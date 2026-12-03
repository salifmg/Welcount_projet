import { useState } from "react";
import api from "./api/axios";

function TransactionForm() {
  const [form, setForm] = useState({
    amount: "",
    label: "",
    reference: "",
    type: "transfer"
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/transactions", {
        ...form,
        amount: Number(form.amount)
      });

      setMessage(
        `Transaction enregistrée ! Balance : ${response.data.user.balance}`
      );

      setForm({
        amount: "",
        label: "",
        reference: "",
        type: "transfer"
      });

    } catch (error) {
      setMessage(
        error.response?.data?.error || "Une erreur est survenue"
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">

      <input
        type="number"
        name="amount"
        placeholder="Montant (ex : 500)"
        value={form.amount}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="label"
        placeholder="Label"
        value={form.label}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="reference"
        placeholder="Référence"
        value={form.reference}
        onChange={handleChange}
        required
      />

      <select
        name="type"
        value={form.type}
        onChange={handleChange}
      >
        <option value="transfer">Transfer</option>
        <option value="card_pending">Card pending</option>
        <option value="card_settled">Card settled</option>
      </select>

      <button type="submit">
        Ajouter la transaction
      </button>

      <p>{message}</p>

    </form>
  );
}

export default TransactionForm;