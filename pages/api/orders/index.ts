import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // GET /api/orders  (newest first)
  if (req.method === "GET") {
    const orders = await prisma.order.findMany({ orderBy: { id: "desc" } });
    return res.status(200).json({ orders });
  }

  // POST body: { "customer": "Meena", "items": [{ "itemId": 1, "qty": 2 }] }
  if (req.method === "POST") {
    const { customer, items } = req.body;
    let total = 0;
    const lines = [];

    for (const wanted of items) {
      const item = await prisma.menuItem.findUnique({ where: { id: wanted.itemId } });
      if (!item) return res.status(400).json({ error: "Item not found" });

      lines.push({ menuItemId: item.id, name: item.name, price: item.price, qty: wanted.qty });
      total += item.price * wanted.qty;
    }

    const order = await prisma.order.create({
      data: { customer, total, items: { create: lines } },
    });

    return res.status(201).json({ order });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
