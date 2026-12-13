import type { Order } from "@/types/menu";

type Props = { orders: Order[]; onSaved: () => void };

export default function OrderList({ orders, onSaved }: Props) {
  async function changeStatus(id: number, status: string) {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    onSaved();
  }

  return (
    <div className="card">
      {orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((order) => (
        <div className="row" key={order.id}>
          <span className="grow">
            #{order.id} {order.customer} - Rs {order.total} - {order.status}
          </span>

          {order.status === "OPEN" && (
            <>
              <button onClick={() => changeStatus(order.id, "PAID")}>Mark paid</button>
              <button onClick={() => changeStatus(order.id, "CANCELLED")}>Cancel</button>
            </>
          )}
          <a href={`/api/orders/${order.id}/receipt`} target="_blank">
            Receipt
          </a>
        </div>
      ))}
    </div>
  );
}
