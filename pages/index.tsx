import { useEffect, useState } from "react";
import MenuForm from "@/components/MenuForm";
import MenuList from "@/components/MenuList";
import OrderForm from "@/components/OrderForm";
import OrderList from "@/components/OrderList";
import type { MenuItem, Order } from "@/types/menu";

export default function Home() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true); // true until the first load finishes
  const [error, setError] = useState("");

  // get fresh data from the backend, main refersh state, updates all components whenever any change is triggered by the frontend
  async function refresh() {
    const menuResponse = await fetch("/api/menu");
    const orderResponse = await fetch("/api/orders");

    // if the backend failed, stop here so the page does not crash
    if (!menuResponse.ok || !orderResponse.ok) {
      setError("Could not load data. Is the server running?");
      return;
    }

    const menuData = await menuResponse.json();
    const orderData = await orderResponse.json();

    setMenu(menuData.menu);
    setOrders(orderData.orders);
    setError("");
    setLoading(false);
  }

  // run once when the page opens
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, []);

  // the stats are worked out from the orders we already have
  const open = orders.filter((order) => order.status === "OPEN").length;
  const paid = orders.filter((order) => order.status === "PAID").length;

  let revenue = 0;
  for (const order of orders) {
    if (order.status === "PAID") {
      revenue += order.total;
    }
  }

  return (
    <div className="page">
      <h1>CafeDesk</h1>
      <h3 className="tagline">Keep your order mgmt. clean....</h3>
      <a className="btn" href="/api/report" target="_blank">
        Owner Report
      </a>

      {error && <p className="error">{error}</p>}
      {loading && !error && <p>Loading...</p>}

      {!loading && (
        <>
          <div className="stats">
            <div className="stat blue">
              Orders<b>{orders.length}</b>
            </div>
            <div className="stat orange">
              Open<b>{open}</b>
            </div>
            <div className="stat green">
              Paid<b>{paid}</b>
            </div>
            <div className="stat brown">
              Revenue<b>₹{revenue}</b>
            </div>
          </div>
          <h2>Menu</h2>
          <MenuForm onSaved={refresh} />
          <MenuList items={menu} onSaved={refresh} />
          <h2>New order</h2>
          <OrderForm items={menu} onSaved={refresh} />
          <h2>Orders</h2>
          <OrderList orders={orders} onSaved={refresh} />
        </>
      )}
    </div>
  );
}
