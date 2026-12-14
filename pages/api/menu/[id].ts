import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

// handles requests about one specific menu item.

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Pages Router has no req.params: the [id] in the URL arrives in req.query
  const id = Number(req.query.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Id must be a number" });
  }

  const item = await prisma.menuItem.findUnique({ where: { id } });
  if (!item) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  // GET reads data. It never changes anything and has no body. In CafeDesk, GET is used for the menu list, the orders list, one item, one order, the receipt, the report, health and hours.
  if (req.method === "GET") {
    return res.status(200).json({ item });
  }

  // PATCH changes only "available" (switch an item on or off), no price or other stuff
  if (req.method === "PATCH") {
    const { available } = req.body || {};

    if (typeof available !== "boolean") {
      return res.status(400).json({ error: "available must be true or false" });
    }
    const updated = await prisma.menuItem.update({ where: { id }, data: { available } });
    return res.status(200).json({ item: updated });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
