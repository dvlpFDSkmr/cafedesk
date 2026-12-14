import { useState } from "react";
import type { MenuItem } from "@/types/menu";

type Props = { items: MenuItem[]; onSaved: () => void };

export default function MenuList({ items, onSaved }: Props) {
  const [error, setError] = useState("");

  // PATCH: change only "available"
  async function toggle(item: MenuItem) {
    const response = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error);
      return;
    }

    setError("");
    onSaved();
  }

  return (
    <div className="card">
      {error && <p className="error">{error}</p>}
      {items.length === 0 && <p>No menu items yet. Add one above.</p>}

      {items.map((item) => (
        <div className="row" key={item.id}>
          <span className={`tag ${item.category}`}>{item.category}</span>
          <div className="grow">
            <strong>{item.name}</strong>
            <div className="muted">
              {!item.available && "Switched off"}
              {item.available && item.stock > 0 && `${item.stock} left`}
              {item.available && item.stock === 0 && "Out of stock"}
            </div>
          </div>
          <span className="price">₹{item.price}</span>
          <button className="light" onClick={() => toggle(item)}>
            {item.available ? "Switch off" : "Switch on"}
          </button>
        </div>
      ))}
    </div>
  );
}
