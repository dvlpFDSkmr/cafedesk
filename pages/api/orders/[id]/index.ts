import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = Number(req.query.id);
  console.log("[order]", req.method, req.query.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: "Id must be number" });
  }

  try {
    const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (req.method === "GET") {
      return res.status(200).json({ order });
    }

    if (req.method === "PATCH") {
      const { status } = req.body;

      if (status !== "PAID" && status !== "CANCELLED") {
        return res.status(400).json({ error: "status must be PAID or CANCELLED" });
      }

      // only OPEN orders can change, so stock can't be returned twice
      if (order.status !== "OPEN") {
        return res.status(400).json({ error: `Order is already ${order.status}` });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const result = await tx.order.update({
          where: { id },
          data: { status: status as Prisma.OrderUpdateInput["status"] },
          include: { items: true },
        });

        if (status === "CANCELLED") {
          for (const line of order.items) {
            await tx.menuItem.updateMany({
              where: { id: line.menuItemId },
              data: { stock: { increment: line.qty } },
            });
          }
        }

        return result;
      });

      console.log("[order] status changed", id, status);
      return res.status(200).json({ order: updated });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("[order] failed", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}