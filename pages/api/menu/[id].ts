import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

const MANAGER_KEY = "manager123";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = Number(req.query.id);
  console.log("[menu-item]", req.method, req.query.id);

  if (isNaN(id)) {
    // 404 bad request
    return res.status(400).json({ error: "Id must be number" });
  }

  // find item with help of id
  const item = await prisma.menuItem.findUnique({ where: { id } });

  if (!item) {
    // 404 not found
    return res.status(404).json({ error: "Menu item not found" });
  }

  if (req.method === "GET") {
    return res.status(200).json({ item });
  }

  // Replace an item's editable details.
  if (req.method === "PUT") {
    const { name, price, category } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: "PUT needs name, price and category" });
    }

    try {
      const updated = await prisma.menuItem.update({ where: { id }, data: { name, price, category, available: true } });

      return res.status(200).json({ updated });
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        return res.status(409).json({ error: "The new name is already used by another item" });
      }

      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  // switch an item off ( available: false ) and back on
  // client change only the fields it sends
  if (req.method === "PATCH") {
    const body = req.body;
    const data: Prisma.MenuItemUpdateInput = {};

    if (body.name !== undefined) data.name = body.name;
    if (body.price !== undefined) data.price = body.price;
    if (body.category !== undefined) data.category = body.category;
    if (body.available !== undefined) data.available = body.available;
    if (body.stock !== undefined) data.stock = body.stock;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: "Nothing to change" });
    }

    try {
      const updated = await prisma.menuItem.update({ where: { id }, data });
      return res.status(200).json(updated);
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        return res.status(409).json({ error: "That name already exists" });
      }

      console.error("[menu-item] update failed", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  if (req.method === "DELETE") {
    const key = req.headers["x-cafe-key"];
    if (key !== MANAGER_KEY) {
      console.log("[menu-item] delete refused");
      return res.status(401).json({ error: "Manager key required" });
    }

    try {
      const removed = await prisma.menuItem.delete({ where: { id } });
      console.log("[deleted-item]", removed);

      return res.status(200).json({ message: "Deleted", id: id });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        // HTTP 409 Conflict status code indicates that a request could not be completed because it conflicts with the current state of the target resource.
        return res.status(409).json({ error: "This item is in past orders. Switch it off instead." });
      }

      console.log(error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
  return res.status(405).json({ error: "Method not allowed" });
}
