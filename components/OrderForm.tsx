import { useState } from "react";
import type { MenuItem } from "../types/menu";

type OrderFormProps = {
  items: MenuItem[];
  onPlaced: () => void;
};

export default function OrderForm({ items, onPlaced }: OrderFormProps) {
  const [customer, setCustomer] = useState("");
  const [qty, setQty] = useState<Record<number, number>>({});
  const [error, setError] = useState("");

  const orderable = items.filter((item) => item.available && item.stock > 0);

  function change(id: number, amount: number) {
    const current = qty[id] ?? 0;
    setQty({ ...qty, [id]: Math.max(0, current + amount) });
  }

  async function placeOrder() {
    const lines = orderable
      .filter((item) => (qty[item.id] ?? 0) > 0)
      .map((item) => ({ itemId: item.id, qty: qty[item.id] }));

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, items: lines }),
    });
    const data = await response.json();

    if (response.status !== 201) {
      setError(data.error);
      return;
    }

    setCustomer("");
    setQty({});
    setError("");
    onPlaced();
  }

  return (
    <div className="card">
      <input placeholder="Customer name" value={customer} onChange={(e) => setCustomer(e.target.value)} />

      {orderable.map((item) => (
        <div className="item" key={item.id}>
          <span className="item-main">
            {item.name} - Rs {item.price}
          </span>
          <button onClick={() => change(item.id, -1)}>-</button>
          <span> {qty[item.id] ?? 0} </span>
          <button onClick={() => change(item.id, 1)}>+</button>
        </div>
      ))}

      <button className="btn" onClick={placeOrder}>
        Place order
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}