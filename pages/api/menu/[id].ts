import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

const MANAGER_KEY = "manager123";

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

  if (req.method === "GET") {
    return res.status(200).json({ item });
  }

  // PATCH changes only "available" (switch an item on or off)
  if (req.method === "PATCH") {
    const { available } = req.body || {};

    if (typeof available !== "boolean") {
      return res.status(400).json({ error: "available must be true or false" });
    }

    const updated = await prisma.menuItem.update({ where: { id }, data: { available } });
    return res.status(200).json({ item: updated });
  }

  // DELETE needs the header  x-cafe-key: manager123
  if (req.method === "DELETE") {
    if (req.headers["x-cafe-key"] !== MANAGER_KEY) {
      return res.status(401).json({ error: "Manager key required" });
    }

    try {
      await prisma.menuItem.delete({ where: { id } });
      return res.status(200).json({ message: "Deleted", id });
    } catch (err) {
      // P2003 = old orders still point to this item
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
        return res.status(409).json({ error: "This item is in past orders. Switch it off instead." });
      }
      throw err;
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}