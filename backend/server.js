//stricte minimum => *
import { initDB } from "./db.js"; //*
import express from "express"; //*
import cors from "cors"; //*
import { getDB } from "./db.js";
// const express = require("express"); 
// const cors = require("cors");

const app = express();//*
const PORT = 3000;//*
const corsOptions = {
	origin: ["http://localhost:5173/"],
};

await initDB(); //await si async

// Middlewares
app.use(cors(corsOptions)); //*
app.use(express.json());

// Première route de test
app.get("/api", (req, res) => {//*
  res.json({ message: "API operationnelle" });
});

// app.post("/api/test", (req, res) => {
//   const body = req.body; 
//   const name = body.name;

// });

//test nouvelle route
app.get("/api/test", (req, res) => {
  // Valeurs hardcodées, remplacées plus tard par SQLite
  res.json({
    testMulti: [
      {
        source: "visa",
        personne: "Jean edouard",
        montant: 500
      }
    ]
  });
});

//test nouvelle route
app.get("/api/card", (req, res) => {//*
  res.json({ marque: ["visa", "mastercard"] });
});

// Démarrage du serveur
app.listen(PORT, () => {//*
  console.log(`API démarree sur http://localhost:${PORT}/api`);
});

// user doit etre cree des le lancement
// formulaire pour transactions (front)
// selectionner montant, raison, type d'envoi, a qui l'envoi est fait


// Ajouter une transaction
app.post("/api/transactions", async (req, res) => {
  const { amount, label, reference, type } = req.body;

  // Validation
  if (
    !Number.isSafeInteger(amount) ||
    !label?.trim() ||
    !reference?.trim() ||
    !["transfer", "card_pending", "card_settled"].includes(type)
  ) {
    return res.status(400).json({
      error: "Données invalides"
    });
  }

  const db = getDB();

  try {
    await db.run("BEGIN IMMEDIATE");

    // Récupérer betatester
    const user = await db.get(
      "SELECT id FROM users WHERE name = ?",
      ["betatester"]
    );

    if (!user) {
      throw new Error("Utilisateur betatester introuvable");
    }

    // Insérer la transaction
    const result = await db.run(
      `INSERT OR IGNORE INTO transactions
       (userId, amount, label, reference, type)
       VALUES (?, ?, ?, ?, ?)`,
      [user.id, amount, label.trim(), reference.trim(), type]
    );

    // Mettre à jour la balance uniquement si l'insertion a réussi
    if (result.changes > 0 && type !== "card_pending") {
      await db.run(
        `UPDATE users
         SET balance = balance + ?
         WHERE id = ?`,
        [amount, user.id]
      );
    }

    await db.run("COMMIT");

    if (result.changes === 0) {
      return res.status(409).json({
        error: "Cette transaction existe déjà"
      });
    }

    const updatedUser = await db.get(
      "SELECT id, name, balance FROM users WHERE id = ?",
      [user.id]
    );

    res.status(201).json({
      message: "Transaction enregistrée !",
      user: updatedUser
    });

  } catch (error) {
    await db.run("ROLLBACK");

    console.error(error);

    res.status(500).json({
      error: "Erreur lors de l'enregistrement"
    });
  }
});