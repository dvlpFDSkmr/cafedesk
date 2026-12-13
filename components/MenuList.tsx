import type { MenuItem } from "@/types/menu";

type Props = { items: MenuItem[]; onSaved: () => void };

export default function MenuList({ items, onSaved }: Props) {
  // PATCH: change only "available"
  async function toggle(item: MenuItem) {
    await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });
    onSaved();
  }

 return (
  <div className="card">
    {items.length === 0 && <p>No menu items yet. Add one above.</p>}

    {items.map((item) => (
      <div className="row" key={item.id}>
        <span className={`tag ${item.category}`}>{item.category}</span>
        <div className="grow">
          <strong>{item.name}</strong>
          <div className="muted">
            {item.available ? `${item.stock} left` : "Switched off"}
          </div>
        </div>
        <span className="price">₹{item.price}</span>
        <button className="light" onClick={() => toggle(item)}>
          {item.available ? "Mark sold out" : "Back on"}
        </button>
      </div>
    ))}
  </div>
);
}
