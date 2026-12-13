import { useEffect, useState } from "react";
import type { MenuItem, Order, Stats } from "../types/menu";
import StatsCard from "@/components/StatsCard";
import MenuList from "@/components/MenuList";
import MenuForm from "@/components/MenuForm";
import OrderForm from "@/components/OrderForm";

function statusColor(status: string): string {
  if (status === "OPEN") return "#d97706";
  if (status === "PAID") return "#16a34a";
  return "#9ca3af";
}

export default function Home() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  async function loadMenu() {
    const response = await fetch("/api/menu");
    const data = await response.json();
    setMenu(data.menu);
  }

  async function loadOrders() {
    const response = await fetch("/api/orders");
    const data = await response.json();
    setOrders(data.orders);
  }

  async function loadStats() {
    const response = await fetch("/api/stats");
    const data: Stats = await response.json();
    setStats(data);
  }

  function refresh() {
    loadMenu();
    loadOrders();
    loadStats();
  }

  async function sendPatch(url: string, body: object) {
    await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    refresh();
  }

  function toggleAvailable(item: MenuItem) {
    sendPatch(`/api/menu/${item.id}`, { available: !item.available });
  }

  function changeStatus(order: Order, status: string) {
    sendPatch(`/api/orders/${order.id}`, { status });
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>CafeDesk</h1>
          <p className="soft">Manage your menu and orders</p>
        </div>
        <a className="btn" href="/api/report?download=true">
          Download Sales Report
        </a>
      </header>

      {stats && (
        <div className="stats">
          <StatsCard label="Orders" value={stats.orders} />
          <StatsCard label="Open" value={stats.open} color="#d97706" />
          <StatsCard label="Paid" value={stats.paid} color="#16a34a" />
          <StatsCard label="Revenue" value={`Rs ${stats.revenue}`} />
        </div>
      )}

      <MenuForm onAdded={refresh} />

      <h2>Menu</h2>
      <MenuList items={menu} onToggleAvailable={toggleAvailable} />

      <h2>New order</h2>
      <OrderForm items={menu} onPlaced={refresh} />

      <h2>Orders</h2>
      <div className="card">
        {orders.length === 0 && <p className="empty">No orders yet.</p>}
        {orders.map((order) => (
          <div className="item" key={order.id}>
            <span>#{order.id}</span>
            <span className="item-main">{order.customer}</span>
            <span className="badge" style={{ background: statusColor(order.status) }}>
              {order.status}
            </span>
            <span>Rs {order.total}</span>

            {order.status === "OPEN" && (
              <>
                <button className="btn" onClick={() => changeStatus(order, "PAID")}>
                  Mark paid
                </button>
                <button className="btn btn-light" onClick={() => changeStatus(order, "CANCELLED")}>
                  Cancel
                </button>
              </>
            )}

            {order.status === "PAID" && (
              <a className="btn btn-light" href={`/api/orders/${order.id}/receipt`}>
                Receipt
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}