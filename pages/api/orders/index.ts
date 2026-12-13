import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log("[orders]", req.method, req.url);

  // GET /api/orders?status=open
  if (req.method === "GET") {
    const status = req.query.status ? String(req.query.status).toUpperCase() : undefined;

    if (status && !["OPEN", "PAID", "CANCELLED"].includes(status)) {
      return res.status(400).json({ error: "status must be OPEN, PAID or CANCELLED" });
    }

    const orders = await prisma.order.findMany({
      where: { status: status as OrderStatus | undefined },
      orderBy: { id: "desc" },
    });
    return res.status(200).json({ orders });
  }

  // POST body: { "customer": "Meena", "items": [{ "itemId": 1, "qty": 2 }] }
  if (req.method === "POST") {
    const { customer, items } = req.body || {};

    if (typeof customer !== "string" || customer.trim() === "" || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "customer and items are required" });
    }

    const lines = [];
    const used: number[] = [];
    let total = 0;

    // the server reads the real price, the client never sends it
    for (const wanted of items) {
      const itemId = Number(wanted?.itemId);
      const qty = Number(wanted?.qty);

      if (!Number.isInteger(itemId) || !Number.isInteger(qty) || qty < 1 || used.includes(itemId)) {
        return res.status(400).json({ error: "Each item needs a different itemId and a qty of 1 or more" });
      }
      used.push(itemId);

      const item = await prisma.menuItem.findUnique({ where: { id: itemId } });
      if (!item || !item.available) {
        return res.status(400).json({ error: `Item ${itemId} is not available` });
      }
      if (qty > item.stock) {
        return res.status(400).json({ error: `Only ${item.stock} ${item.name} left` });
      }

      lines.push({ menuItemId: item.id, name: item.name, price: item.price, qty });
      total += item.price * qty;
    }

    // $transaction = save the order AND reduce stock together, or do neither
    const [order] = await prisma.$transaction([
      prisma.order.create({ data: { customer: customer.trim(), total, items: { create: lines } } }),
      ...lines.map((line) =>
        prisma.menuItem.update({ where: { id: line.menuItemId }, data: { stock: { decrement: line.qty } } })
      ),
    ]);

    return res.status(201).json({ order });
  }

  return res.status(405).json({ error: "Method not allowed" });
}