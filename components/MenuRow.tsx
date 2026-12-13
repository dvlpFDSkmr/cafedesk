import type { MenuItem } from "../types/menu";

type MenuRowProps = {
  item: MenuItem;
  onToggleAvailable: (m: MenuItem) => void;
};

function categoryColor(category: string): string {
  if (category === "drink") return "#2563eb";
  if (category === "snack") return "#d97706";
  if (category === "dessert") return "#be185d";
  return "#6b7280";
}

export default function MenuRow({ item, onToggleAvailable }: MenuRowProps) {
  const dotColor = item.available ? "#16a34a" : "#9ca3af";
  const price = `Rs ${item.price}`;
  const stockText = item.stock === 0 ? "Out of stock" : `${item.stock} left`;

  return (
  <div className={item.available ? "item" : "item soldout"}>
    <span className="dot" style={{ background: dotColor }}></span>
    <span className="badge" style={{ background: categoryColor(item.category) }}>
      {item.category}
    </span>
    <div className="item-main">
      <strong>{item.name}</strong>
      {!item.available && <div className="item-sub">Switched off today</div>}
    </div>
    <span className={item.stock === 0 ? "stock out" : "stock"}>{stockText}</span>
    <span>{price}</span>
    <button className="btn btn-light" onClick={() => onToggleAvailable(item)}>
      {item.available ? "Sold out" : "Back on"}
    </button>
  </div>
);
}
