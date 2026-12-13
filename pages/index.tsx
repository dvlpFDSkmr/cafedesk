import { useEffect, useState } from "react";
import type { MenuItem, Stats } from "../types/menu";
import StatsCard from "@/components/StatsCard";

export default function Home() {
  const [message, setMessage] = useState<string>("not asked yet");
  const [refresh, setRefresh] = useState<number>(0);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsRefresh, setStatsRefresh] = useState<number>(0);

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

  useEffect(() => {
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

    loadStats();
  }, [statsRefresh]);

  return (
    <main>
      <h1>CafeDesk</h1>
      <button onClick={() => setRefresh((prev) => prev + 1)}>Are we open?</button>
      <p>Cafe says : {message}</p>

      <button onClick={() => setStatsRefresh((prev) => prev + 1)}>Refresh stats</button>

      {stats && (
        <div className="stats">
          <StatsCard label="Orders" value={stats.orders} />
          <StatsCard label="Open" value={stats.open} color="#d97706" />
          <StatsCard label="Paid" value={stats.paid} color="#16a34a" />
          <StatsCard label="Revenue" value={stats.revenue} />
        </div>
      )}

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
