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

// export function getDB() {
//   if (!db) {
//     throw new Error("La base de données n'est pas initialisée !");
//   }

//   return db;
// }
