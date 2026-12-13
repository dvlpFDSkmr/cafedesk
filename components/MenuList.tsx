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
          <span className="grow">
            {item.name} ({item.category}) - Rs {item.price} - {item.stock} left
            {!item.available && " - switched off"}
          </span>
          <button onClick={() => toggle(item)}>{item.available ? "Sold out" : "Back on"}</button>
        </div>
      ))}
    </div>
  );
}
