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
    try {
      const response = await fetch("/api/menu");
      if (!response.ok) {
        throw new Error("Error fetching menu");
      }
      const data = await response.json();
      setMenu(data.menu);
    } catch (error) {
      console.log(error);
    }
  }

  async function loadOrders() {
    try {
      const response = await fetch("/api/orders");
      if (!response.ok) {
        throw new Error("Error fetching orders");
      }
      const data = await response.json();
      setOrders(data.orders);
    } catch (error) {
      console.log(error);
    }
  }

  async function loadStats() {
    try {
      const response = await fetch("/api/stats");
      if (!response.ok) {
        throw new Error("Error fetching stats");
      }
      const data: Stats = await response.json();
      setStats(data);
    } catch (error) {
      console.log(error);
    }
  }

  function refresh() {
    loadMenu();
    loadOrders();
    loadStats();
  }

  async function toggleAvailable(item: MenuItem) {
    try {
      const response = await fetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: !item.available }),
      });
      if (!response.ok) {
        throw new Error("Error updating item");
      }
      refresh();
    } catch (error) {
      console.log(error);
    }
  }

  async function markPaid(order: Order) {
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      });
      if (!response.ok) {
        throw new Error("Error marking order paid");
      }
      refresh();
    } catch (error) {
      console.log(error);
    }
  }

  async function cancelOrder(order: Order) {
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (!response.ok) {
        throw new Error("Error cancelling order");
      }
      refresh();
    } catch (error) {
      console.log(error);
    }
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
        <div>
          {/* Report link goes here in Exercise 4.6 */}
          <button className="btn" onClick={refresh}>
            Refresh
          </button>
        </div>
      </header>

      {stats && (
        <div className="stats">
          <StatsCard label="Orders" value={stats.orders} />
          <StatsCard label="Open" value={stats.open} color="#d97706" />
          <StatsCard label="Paid" value={stats.paid} color="#16a34a" />
          <StatsCard label="Revenue" value={stats.revenue} />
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
            <div className="item-main">
              <strong>{order.customer}</strong>
            </div>
            <span className="badge" style={{ background: statusColor(order.status) }}>
              {order.status}
            </span>
            <span>Rs {order.total}</span>
            {order.status === "OPEN" && (
              <>
                <button className="btn" onClick={() => markPaid(order)}>
                  Mark paid
                </button>
                <button className="btn btn-light" onClick={() => cancelOrder(order)}>
                  Cancel
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
