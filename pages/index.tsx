import { useEffect, useState } from "react";
import type { MenuItem } from "../types/menu";

export default function Home() {
  const [message, setMessage] = useState<string>("not asked yet");
  const [refresh, setRefresh] = useState<number>(0);
  const [menu, setMenu] = useState<MenuItem[]>([]);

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

    askHours();
  }, [refresh]);

  useEffect(() => {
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

    loadMenu();
  }, []);

  return (
    <main>
      <h1>CafeDesk</h1>
      <button onClick={() => setRefresh((prev) => prev + 1)}>Are we open?</button>
      <p>Cafe says : {message}</p>

      <h2>Menu</h2>
      {menu.map((item) => (
        <p key={item.id}>
          {item.category} - {item.name} - {item.price}
          {!item.available && " (off)"}
        </p>
      ))}
    </main>
  );
}