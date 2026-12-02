import { open } from "sqlite";
import sqlite3 from "sqlite3";

let db;

export async function initDB() {
  db = await open({
    filename: "database/database.sqlite",
    driver: sqlite3.Database
  });

  await db.exec("PRAGMA foreign_keys = ON");

  console.log("Base de données SQLite connectée !");

  return db;
}

//ajouter sous dans compte
await db.exec(`
  CREATE TABLE IF NOT EXISTS   users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    createdAt DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// label = description de la transaction
// reference = identifiant permettant de suivre une opération, du paiement initial jusqu'à sa comptabilisation
// type = nature/état de la transaction : transfer, card_pending ou card_settled

// await db.exec(`
//   CREATE TABLE IF NOT EXISTS transactions (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     amount INTEGER NOT NULL,
//     label TEXT NOT NULL,
//     reference TEXT NOT NULL,
//     type TEXT NOT NULL CHECK (
//       type IN ('transfer', 'card_pending', 'card_settled')
//     ),
//     receivedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
//     userId INTEGER,
//     FOREIGN KEY (userId) REFERENCES users(id)
//     UNIQUE(reference, type)
//   );
// `);

// export function getDB() {
//   if (!db) {
//     throw new Error("La base de données n'est pas initialisée !");
//   }

//   return db;
// }
