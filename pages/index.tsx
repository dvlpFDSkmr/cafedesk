import { useEffect, useState } from "react";
import MenuForm from "@/components/MenuForm";
import MenuList from "@/components/MenuList";
import OrderForm from "@/components/OrderForm";
import OrderList from "@/components/OrderList";
import type { MenuItem, Order, Stats } from "@/types/menu";

export default function Home() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  // get fresh data from the backend
  async function refresh() {
    const menuData = await (await fetch("/api/menu")).json();
    const orderData = await (await fetch("/api/orders")).json();
    const statsData = await (await fetch("/api/stats")).json();

    setMenu(menuData.menu);
    setOrders(orderData.orders);
    setStats(statsData);
  }

  // run once when the page opens
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, []);

  return (
    <div className="page">
      <h1>CafeDesk</h1>
      <h3 style={{ fontStyle: "Italic" }}>Keep your order mgmt. clean....</h3>
      <a className="btn" href="/api/report" target="_blank">
        Owner Report
      </a>
      <br /> <br />
      {stats && (
        <div className="stats">
          <div className="stat blue">
            Orders<b>{stats.orders}</b>
          </div>
          <div className="stat orange">
            Open<b>{stats.open}</b>
          </div>
          <div className="stat green">
            Paid<b>{stats.paid}</b>
          </div>
          <div className="stat brown">
            Revenue<b>₹{stats.revenue}</b>
          </div>
        </div>
      )}
      <h2>Menu</h2>
      <MenuForm onSaved={refresh} />
      <MenuList items={menu} onSaved={refresh} />
      <h2>New order</h2>
      <OrderForm items={menu} onSaved={refresh} />
      <h2>Orders</h2>
      <OrderList orders={orders} onSaved={refresh} />
    </div>
  );
}
