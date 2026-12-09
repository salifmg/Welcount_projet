import { open } from "sqlite";
import sqlite3 from "sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let db;

export async function initDB() {
  // Crée le dossier "database" à côté de ce fichier s'il n'existe pas
  const dbDir = path.join(__dirname, "database");
  fs.mkdirSync(dbDir, { recursive: true });

  db = await open({
    filename: path.join(dbDir, "database.sqlite"),
    driver: sqlite3.Database
  });

  await db.exec("PRAGMA foreign_keys = ON");

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      balance INTEGER NOT NULL DEFAULT 0,
      tempBalance INTEGER NOT NULL DEFAULT 0,
      name TEXT NOT NULL,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // label = description de la transaction
  // reference = identifiant permettant de suivre une opération, du paiement initial jusqu'à sa comptabilisation
  // status = état de la transaction : pending, settled ou refused
  await db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      label TEXT NOT NULL,
      reference TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL CHECK (
        status IN ('pending', 'settled', 'refused')
      ),
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      settleAt DATETIME,
      settledAt DATETIME,
      FOREIGN KEY (userId) REFERENCES users(id)
    );
  `);

  console.log("Base de données SQLite connectée");

  const betatester = await db.get(
    "SELECT id FROM users WHERE name = ?",
    ["betatester"]
  );

  if (!betatester) {
    await db.run(
      "INSERT INTO users (name, balance, tempBalance) VALUES (?, ?, ?)",
      ["betatester", 1000, 1000]
    );
    console.log("Utilisateur betatester créé");
  } else {
    console.log("Utilisateur betatester existe déjà");
  }

  return db;
}

export function getDB() {
  if (!db) {
    throw new Error("La base de données n'est pas initialisée !");
  }

  return db;
}