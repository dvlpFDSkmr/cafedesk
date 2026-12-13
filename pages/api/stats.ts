import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      const orders = await prisma.order.count();
      const open = await prisma.order.count({ where: { status: "OPEN" } });
      const paid = await prisma.order.count({ where: { status: "PAID" } });

      const paidSum = await prisma.order.aggregate({
        _sum: { total: true },
        where: { status: "PAID" },
      });

      return res.status(200).json({
        orders,
        open,
        paid,
        revenue: paidSum._sum.total ?? 0,
      });
    } catch (error) {
      console.error("[stats] failed", error);
      return res.status(500).json({ error: "Could not read stats" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
