import { useEffect, useState } from "react";

export default function Home() {
  const [message, setMessage] = useState<string>("not asked yet");
  const [refresh, setRefresh] = useState<number>(0);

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

  return (
    <main>
      <h1>CafeDesk</h1>
      <button onClick={() => setRefresh((prev) => prev + 1)}>Are we open?</button>
      <p>Cafe says : {message}</p>
    </main>
  );
}
