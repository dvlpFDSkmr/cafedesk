import type { NextApiRequest, NextApiResponse } from "next";

// sample menu
export default function menu(req: NextApiRequest, res: NextApiResponse) {
  const menuItems = [
    {
      index: 1,
      name: "Cafe Latte",
      price: 150,
      category: "drink",
    },
    {
      index: 2,
      name: "Cold Coffee",
      price: 180,
      category: "drink",
    },
    {
      index: 3,
      name: "Veg Samosa",
      price: 40,
      category: "snack",
    },
    {
      index: 4,
      name: "Choco Brownie",
      price: 120,
      category: "dessert",
    },
  ];

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  console.log(`[sample menu] : ${menuItems.length}`);
  return res.status(200).json({
    menuItems,
  });
}
