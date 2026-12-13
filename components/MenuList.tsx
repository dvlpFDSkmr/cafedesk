import type { MenuItem } from "../types/menu";
import MenuRow from "./MenuRow";

type MenuListProps = {
  items: MenuItem[];
  onToggleAvailable: (m: MenuItem) => void;
};

export default function MenuList({ items, onToggleAvailable }: MenuListProps) {
  if (items.length === 0) {
    return (
      <div className="card">
        <p className="empty">No menu items yet. Add one above!</p>
      </div>
    );
  }

  return (
    <div className="card">
      {items.map((item) => (
        <MenuRow key={item.id} item={item} onToggleAvailable={onToggleAvailable} />
      ))}
    </div>
  );
}
