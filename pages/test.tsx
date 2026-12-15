import React, { useState } from "react";

export default function Test() {
  const [num1, setnum1] = useState<number>(0);
  const [num2, setnum2] = useState<number>(0);
  const [sum, setSum] = useState<number>(0);

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    const response = await fetch("./api/sum/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: num1, b: num2 }),
    });

    const data = await response.json();
    setSum(data.sum)
  }

  return (
    <div>
      <h1>Test Page</h1>

      <form onSubmit={handleSubmit}>
        <input type="number" value={num1} onChange={(e) => setnum1(Number(e.target.value))} />
        <input type="number" value={num2} onChange={(e) => setnum2(Number(e.target.value))} />

        <button type="submit"> submit</button>
      </form>

      <h1>{sum}</h1>
    </div>
  );
}
