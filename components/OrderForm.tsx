import { useState } from "react";
import type { MenuItem } from "@/types/menu";

type Props = { items: MenuItem[]; onSaved: () => void };

export default function OrderForm({ items, onSaved }: Props) {
  const [customer, setCustomer] = useState("");
  const [qty, setQty] = useState<Record<number, number>>({}); // { itemId: quantity }
  const [error, setError] = useState("");

  const available = items.filter((item) => item.available && item.stock > 0);

  async function placeOrder() {
    const lines = available
      .filter((item) => qty[item.id] > 0)
      .map((item) => ({ itemId: item.id, qty: qty[item.id] }));

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, items: lines }),
    });
    const data = await response.json();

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
            {item.name} - Rs {item.price}
          </span>
          <input
            type="number"
            min="0"
            placeholder="Qty"
            value={qty[item.id] || ""}
            onChange={(e) => setQty({ ...qty, [item.id]: Number(e.target.value) })}
          />
        </div>
      ))}

      <button onClick={placeOrder}>Place order</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}