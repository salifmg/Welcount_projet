import { useState, useEffect } from "react";
import api from "./api/axios";

function TransactionForm() {
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");

  const [transactions, setTransactions] = useState([]);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  // Récupérer les données depuis le backend
  const fetchTransactions = async () => {
    try {
      const response = await api.get("/transactions");

      setTransactions(response.data.transactions);
      setUser(response.data.user);

    } catch (error) {
      console.error("Erreur API :", error);
    }
  };

  // Actualiser régulièrement l'historique
  useEffect(() => {
    fetchTransactions();

    const interval = setInterval(fetchTransactions, 2000);

    return () => clearInterval(interval);
  }, []);

  // Envoyer un transfert
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/transactions", {
        amount: Number(amount),
        label
      });

      setMessage(response.data.message);

      setAmount("");
      setLabel("");

      fetchTransactions();

    } catch (error) {
      setMessage(
        error.response?.data?.error || "Erreur lors du transfert"
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-8 gap-8">

      {/* BALANCE */}
      {user && (
        <div className="flex gap-8">
          <div>
            <p>Balance</p>
            <h2>{user.balance} €</h2>
          </div>

          <div>
            <p>Temporary Balance</p>
            <h2>{user.tempBalance} €</h2>
          </div>
        </div>
      )}

      {/* FORM*/}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 w-full max-w-sm"
      >

        <input
          type="number"
          step="1"
          placeholder="Amount (+ ingoing / - outgoing)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          className="border rounded p-2"
        />

        <input
          type="text"
          placeholder="Description"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
          className="border rounded p-2"
        />

        <button
          type="submit"
          className="bg-gray-300 border rounded p-2"
        >
          Transfer money
        </button>

        <p>{message}</p>
      </form>

      {/* HISTORY */}
      <div className="w-full max-w-xl">
        <h2 className="text-xl font-bold mb-4">
          History of transactions
        </h2>

        <div className="flex flex-col gap-3">

          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className={`border rounded-lg p-4 ${
                transaction.status === "pending"
                  ? "border-orange-400 bg-orange-50"
                  : transaction.status === "settled"
                  ? "border-green-400 bg-green-50"
                  : "border-red-400 bg-red-50"
              }`}
            >
              <div className="flex justify-between">
                <strong>{transaction.label}</strong>

                <strong>
                  {transaction.amount > 0 ? "+" : ""}
                  {transaction.amount} €
                </strong>
              </div>

              <div className="flex justify-between mt-2 text-sm">
                <span>
                  {transaction.status === "pending"
                    ? "Pending"
                    : transaction.status === "settled"
                    ? "Settled"
                    : "Refused"}
                </span>

                <span>{transaction.status}</span>
              </div>

              <p className="text-xs mt-2 break-all">
                Reference : {transaction.reference}
              </p>

              <p className="text-xs mt-1">
                {transaction.createdAt}
              </p>
            </div>
          ))}

        </div>
      </div>

    </div>
  );
}

export default TransactionForm;
