//stricte minimum => *
const express = require("express"); //*
const cors = require("cors");

const app = express();//*
const PORT = 3000;//*
const corsOptions = {
	origin: ["http://localhost:5173/"],
};

// Middlewares
app.use(cors(corsOptions));
// app.use(express.json());

// Première route de test
app.get("/api", (req, res) => {//*
  res.json({ message: "API operationnelle" });
});

//test nouvelle route
app.get("/api/card", (req, res) => {//*
  res.json({ marque: ["visa", "mastercard"] });
});

// Démarrage du serveur
app.listen(PORT, () => {//*
  console.log(`API démarree sur http://localhost:${PORT}/api`);
});
