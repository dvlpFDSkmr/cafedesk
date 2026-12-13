import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = Number(req.query.id);
  console.log("[order]", req.method, req.url);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Id must be a number" });
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  if (req.method === "GET") {
    return res.status(200).json({ order });
  }

  // PATCH body: { "status": "PAID" } or { "status": "CANCELLED" }
  if (req.method === "PATCH") {
    const { status } = req.body || {};

    if (status !== "PAID" && status !== "CANCELLED") {
      return res.status(400).json({ error: "status must be PAID or CANCELLED" });
    }
    if (order.status !== "OPEN") {
      return res.status(400).json({ error: `Order is already ${order.status}` });
    }

    // cancelling puts the stock back
    const giveBack = status === "CANCELLED" ? order.items : [];

    const [updated] = await prisma.$transaction([
      prisma.order.update({ where: { id }, data: { status } }),
      ...giveBack.map((line) =>
        prisma.menuItem.update({ where: { id: line.menuItemId }, data: { stock: { increment: line.qty } } })
      ),
    ]);

    return res.status(200).json({ order: updated });
  }

  return res.status(405).json({ error: "Method not allowed" });
}