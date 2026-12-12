import { useEffect, useState } from "react";

interface OrderItem {
  index: number;
  name: string;
  price: number;
  qty: number;
}
type Bill = {
  orderItems: OrderItem[];
  total: number;
};

export default function Home() {
  const [message, setMessage] = useState<string>("not asked yet");
  const [refresh, setRefresh] = useState<number>(0);
  const [bill, setBill] = useState<Bill | null>(null);

  useEffect(() => {
    async function askHours() {
      try {
        const response = await fetch("./api/hours");
        if (!response.ok) {
          throw new Error(`Error fetching data`);
        }
        const data = await response.json();
        setMessage(data.message);
      } catch (error) {
        console.log(error);
      }
    }

    async function loadBill() {
      try {
        const response = await fetch("./api/sample-bill");
        if (!response.ok) {
          throw new Error(`Error fetching data`);
        }
        const data = await response.json();
        setBill(data);
      } catch (error) {
        console.log(error);
      }
    }

    askHours();
    loadBill();
  }, [refresh]);

  return (
    <main>
      <h1>CafeDesk</h1>
      <button onClick={() => setRefresh((prev) => prev + 1)}>Are we open?</button>
      <p>Cafe says : {message}</p>

<br /> <br />
      {bill && (
        <div>
          {bill.orderItems.map((item) => (
            <p key={item.index}>
              {item.name} x {item.qty}
            </p>
          ))}
          <b>Total = {bill.total}rs</b>
        </div>
      )}
    </main>
  );
}
