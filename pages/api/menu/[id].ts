import { Prisma } from "@/generated/prisma/client";
import { checkItem } from "@/lib/checkItem";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

const MANAGER_KEY = "manager123";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Pages Router has no req.params: the [id] in the URL arrives in req.query
  const id = Number(req.query.id);
  console.log("[menu-item]", req.method, req.url);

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

  // PUT replaces the item (send everything). PATCH changes only what you send.
  if (req.method === "PUT" || req.method === "PATCH") {
    const { name, price, category, available, stock } = req.body || {};

    if (req.method === "PUT" && (name === undefined || price === undefined || category === undefined)) {
      return res.status(400).json({ error: "PUT needs name, price and category" });
    }
    const error = checkItem(name, price, category, stock);
    if (error) return res.status(400).json({ error });

    if (available !== undefined && typeof available !== "boolean") {
      return res.status(400).json({ error: "available must be true or false" });
    }

    // Prisma ignores fields that are undefined
    const data = { name: name?.trim(), price, category, available, stock };

    // on PUT, anything optional that was not sent goes back to its default
    if (req.method === "PUT") {
      data.available = available ?? true;
      data.stock = stock ?? 20;
    }

    try {
      const updated = await prisma.menuItem.update({ where: { id }, data });
      return res.status(200).json({ item: updated });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        return res.status(409).json({ error: "That name already exists" });
      }
      throw err;
    }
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