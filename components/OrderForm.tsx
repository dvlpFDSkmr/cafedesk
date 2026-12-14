import { useState } from "react";
import type { MenuItem } from "@/types/menu";

type Props = { items: MenuItem[]; onSaved: () => void };

export default function OrderForm({ items, onSaved }: Props) {
  const [customer, setCustomer] = useState("");
  const [qty, setQty] = useState<Record<number, number>>({}); // { itemId: quantity }
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false); // true while the request is running

  const available = items.filter((item) => item.available && item.stock > 0);

  // just a preview for the user, the server works out the real bill
  let total = 0;
  for (const item of available) {
    if (qty[item.id] > 0) {
      total += item.price * qty[item.id];
    }
  }

  async function placeOrder() {
    if (saving) return; // a double click must not create two orders
    setSaving(true);

    const lines = available
      .filter((item) => qty[item.id] > 0)
      .map((item) => ({ itemId: item.id, qty: qty[item.id] }));

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, items: lines }),
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error);
      return;
    }

    setCustomer("");
    setQty({});
    setError("");
    onSaved();
  }

  return (
    <div className="card">
      <input placeholder="Customer name" value={customer} onChange={(e) => setCustomer(e.target.value)} />

      {available.map((item) => (
        <div className="row" key={item.id}>
          <span className="grow">
            {item.name} - ₹{item.price}
          </span>
          <input
            className="qty"
            type="number"
            min="0"
            max={item.stock}
            placeholder="Qty"
            value={qty[item.id] || ""}
            onChange={(e) => setQty({ ...qty, [item.id]: Number(e.target.value) })}
          />
        </div>
      ))}

      <p>
        Total: <b>₹{total}</b>
      </p>
      <button onClick={placeOrder} disabled={saving}>
        Place order
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
