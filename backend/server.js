//stricte minimum => *
import { initDB } from "./db.js"; //*
import express from "express"; //*
import cors from "cors"; //*
import { getDB } from "./db.js";
import crypto from "node:crypto";
// const express = require("express"); 
// const cors = require("cors");
const app = express();//*
const PORT = 3000;//*

const isProduction = process.env.NODE_ENV === "production";
const corsOptions = {
  origin: isProduction
    ? "http://localhost:4173"
    : "http://localhost:5173"
};

await initDB(); //await car async

// Middlewares
app.use(cors(corsOptions)); //*
app.use(express.json());


let isSettling = false;

async function settleTransactions() {
  if (isSettling) return;

  isSettling = true;

  const db = getDB();

  try {
    await db.run("BEGIN IMMEDIATE");

    const pendingTransactions = await db.all(`
      SELECT id, userId, amount
      FROM transactions
      WHERE status = 'pending'
      AND settleAt <= datetime('now')
    `);

    for (const transaction of pendingTransactions) {

      // Créditer la balance réelle
      await db.run(
        `UPDATE users
         SET balance = balance + ?
         WHERE id = ?`,
        [transaction.amount, transaction.userId]
      );

      // Pour les entrées, l'argent devient disponible maintenant.
      // Pour les sorties, il était déjà réservé dans tempBalance.
      if (transaction.amount > 0) {
        await db.run(
          `UPDATE users
           SET tempBalance = tempBalance + ?
           WHERE id = ?`,
          [transaction.amount, transaction.userId]
        );
      }

      await db.run(
        `UPDATE transactions
         SET status = 'settled',
             settledAt = CURRENT_TIMESTAMP
         WHERE id = ? AND status = 'pending'`,
        [transaction.id]
      );
    }

    await db.run("COMMIT");

  } catch (error) {
    await db.run("ROLLBACK");
    console.error("Erreur de confirmation :", error);

  } finally {
    isSettling = false;
  }
}

setInterval(settleTransactions, 1000);

// Première route de test
app.get("/api", (req, res) => {//*
  res.json({ message: "API operationnelle" });
});


app.get("/api/transactions", async (req, res) => {
  const db = getDB();

  try {
    const user = await db.get(
      `SELECT balance, tempBalance
       FROM users
       WHERE name = ?`,
      ["betatester"]
    );

    const transactions = await db.all(
      `SELECT id, amount, label, reference, status, createdAt, settledAt
       FROM transactions
       WHERE userId = (
         SELECT id FROM users WHERE name = ?
       )
       ORDER BY id DESC`,
      ["betatester"]
    );

    res.json({
      user,
      transactions
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Impossible de récupérer les transactions"
    });
  }
});


// Démarrage du serveur
app.listen(PORT, () => {//*
  console.log(`API démarree sur http://localhost:${PORT}/api`);
});


app.post("/api/test-duplicate", async (req, res) => {
  const db = getDB();

  const reference = "TEST-FR9-DUPLICATE";

  try {
    await db.run(
      `INSERT INTO transactions
       (userId, amount, label, reference, status)
       VALUES (1, 100, 'Test FR9', ?, 'settled')`,
      [reference]
    );

    await db.run(
      `INSERT INTO transactions
       (userId, amount, label, reference, status)
       VALUES (1, 100, 'Test FR9', ?, 'settled')`,
      [reference]
    );

    res.json({ message: "Les deux insertions ont fonctionné." });

  } catch (error) {
    res.json({
      message: "Doublon bloqué par SQLite !",
      error: error.code
    });
  }
});

// user doit etre cree des le lancement
// formulaire pour transactions (front)
// selectionner montant, raison

// Ajouter une transaction
app.post("/api/transactions", async (req, res) => {
  const { amount, label } = req.body;

  if (
    !Number.isSafeInteger(amount) ||
    amount === 0 ||
    typeof label !== "string" ||
    !label.trim()
  ) {
    return res.status(400).json({
      error: "Donnees invalides"
    });
  }
  
  const db = getDB();

  try {
    await db.run("BEGIN IMMEDIATE");

    // Récupérer betatester
    const user = await db.get(
      "SELECT id, balance, tempBalance FROM users WHERE name = ?",
      ["betatester"]
    );

    if (!user) {
      throw new Error("Utilisateur betatester introuvable");
    }

    // Générer automatiquement la référence
   const reference = crypto.randomUUID();

    // Vérifier le solde disponible pour une sortie
    if (amount < 0 && user.tempBalance + amount < 0) {

      await db.run(
        `INSERT INTO transactions
         (userId, amount, label, reference, status)
         VALUES (?, ?, ?, ?, ?)`,
        [user.id, amount, label.trim(), reference, "refused"]
      );

      await db.run("COMMIT");

      return res.status(201).json({
        message: "Transaction refused : insufficient funds",
        status: "refused"
      });
    }

    // Créer le transfert en attente
    await db.run(
      `INSERT INTO transactions
       (userId, amount, label, reference, status, settleAt)
       VALUES (?, ?, ?, ?, 'pending', datetime('now', '+20 seconds'))`,
      [user.id, amount, label.trim(), reference]
    );

    // Réserver immédiatement le montant des sorties
    if (amount < 0) {
      await db.run(
        `UPDATE users
         SET tempBalance = tempBalance + ?
         WHERE id = ?`,
        [amount, user.id]
      );
    }

    await db.run("COMMIT");

    res.status(201).json({
      message: "Transaction created",
      reference,
      status: "pending"
    });

  } catch (error) {
    await db.run("ROLLBACK");

    console.error(error);

    res.status(500).json({
      error: "Erreur lors du transfert"
    });
  }
});