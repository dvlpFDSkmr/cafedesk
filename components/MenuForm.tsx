import { useState } from "react";

export default function MenuForm({ onSaved }: { onSaved: () => void }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("drink");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false); // true while the request is running

  async function addItem() {
    if (saving) return; // ignore a second click
    setSaving(true);

    const response = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price: Number(price), category }),
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error);
      return;
    }

    setName("");
    setPrice("");
    setError("");
    onSaved();
  }

  return (
    <div className="card">
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>drink</option>
        <option>snack</option>
        <option>dessert</option>
      </select>
      <button onClick={addItem} disabled={saving}>
        Add item
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
