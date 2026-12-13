import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

// Owner report: money, items sold, stock left, customers
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const menu = await prisma.menuItem.findMany({ orderBy: { id: "asc" } });
  const orders = await prisma.order.findMany({ include: { items: true } });

  let received = 0;
  let pending = 0;
  const sold: Record<number, number> = {}; // { itemId: qty }
  const customers: Record<string, { orders: number; amount: number }> = {};

  for (const order of orders) {
    if (order.status === "CANCELLED") continue; // cancelled is not a sale

    if (order.status === "PAID") received += order.total;
    else pending += order.total;

    if (!customers[order.customer]) {
      customers[order.customer] = { orders: 0, amount: 0 };
    }
    customers[order.customer].orders += 1;
    customers[order.customer].amount += order.total;

    for (const line of order.items) {
      sold[line.menuItemId] = (sold[line.menuItemId] || 0) + line.qty;
    }
  }

  let text = "CafeDesk Owner Report\n\n";
  text += `Money received: ₹${received}\n`;
  text += `Money pending: ₹${pending}\n\n`;

  text += "ITEMS\n";
  for (const item of menu) {
    text += `${item.name}: sold ${sold[item.id] || 0}, left ${item.stock}\n`;
  }

  text += "\nCUSTOMERS\n";
  for (const name in customers) {
    text += `${name}: ${customers[name].orders} order(s), ₹${customers[name].amount}\n`;
  }

  console.log("[report] sent");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  return res.status(200).send(text);
}