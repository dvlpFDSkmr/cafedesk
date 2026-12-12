import type { NextApiRequest, NextApiResponse } from "next";

// sample bill
export default function bill(req: NextApiRequest, res: NextApiResponse) {
  const orderItems = [
    {
      index: 1,
      name: "Cafe Latte",
      price: 150,
      qty: 6,
    },
    {
      index: 2,
      name: "Veg Samosa",
      price: 40,
      qty: 3,
    },
    {
      index: 3,
      name: "Choco Brownie",
      price: 120,
      qty: 1,
    },
  ];

  let total = 0;
  for (const item of orderItems) {
    total += item.price * item.qty;
  }
  console.log(`Bill : ${total} `);

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  return res.status(200).json({
    orderItems,
    total,
  });
}
