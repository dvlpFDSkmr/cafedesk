import { useState } from "react";

type MenuFormProps = {
  onAdded: () => void;
};

export default function MenuForm({ onAdded }: MenuFormProps) {
  const [name, setName] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [category, setCategory] = useState<string>("drink");
  const [error, setError] = useState<string>("");

  async function addItem() {
    try {
      const response = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, price: Number(price), category }),
      });
      const data = await response.json();

      if (response.status !== 201) {
        setError(data.error);
        return;
      }

      setName("");
      setPrice("");
      setError("");
      onAdded();
    } catch (err) {
      console.log(err);
      setError("Could not reach the server");
    }
  }

  return (
    <div className="card form">
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="drink">drink</option>
        <option value="snack">snack</option>
        <option value="dessert">dessert</option>
      </select>
      <button className="btn" onClick={addItem}>
        Add
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
