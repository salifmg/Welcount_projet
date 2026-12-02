//stricte minimum => *
import { initDB } from "./db.js"; //*
import express from "express"; //*
import cors from "cors"; //*
// const express = require("express"); 
// const cors = require("cors");

const app = express();//*
const PORT = 3000;//*
const corsOptions = {
	origin: ["http://localhost:5173/"],
};

initDB();

// Middlewares
app.use(cors(corsOptions)); //*
app.use(express.json());

// Première route de test
app.get("/api", (req, res) => {//*
  res.json({ message: "API operationnelle" });
});

app.post("/api/test", (req, res) => {
  const body = req.body; 
  const name = body.name;

});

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