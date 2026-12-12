import { Prisma, Category } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // The server can't trust what comes in. Anyone can send anything. Check at the door, so bad data never reaches the kitchen.
  if (req.method === "POST") {
    const { name, price, category, stock } = req.body;

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "name must be non-empty text" });
    }

    if (typeof price !== "number" || price <= 0) {
      return res.status(400).json({ error: "price must be a number greater than 0" });
    }

    const allowed = Object.values(Category) as string[];
    if (category !== undefined && !allowed.includes(String(category))) {
      return res.status(400).json({ error: "category must be drink, snack or dessert" });
    }

    try {
      const item = await prisma.menuItem.create({
        data: {
          name: name.trim(),
          price,
          category: (category as Category) ?? Category.drink,
          stock: stock ?? 20,
        },
      });

      console.log("[menu] created", item.name);
      return res.status(201).json({ item });
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        return res.status(409).json({ error: "That name already exists" });
      }

      console.error("[menu] create failed", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  if (req.method === "GET") {
    const where: Prisma.MenuItemWhereInput = {};
    const category = req.query.category;

    if (category) {
      const allowed = ["drink", "snack", "dessert"];
      if (!allowed.includes(String(category))) {
        return res.status(400).json({ error: "category must be drink, snack or dessert" });
      }
      where.category = category as Category;
    }

    const search = req.query.search;
    if (search) {
      where.name = { contains: String(search), mode: "insensitive" };
    }

    try {
      const menu = await prisma.menuItem.findMany({ where, orderBy: { id: "asc" } });
      return res.status(200).json({ menu });
    } catch (error) {
      console.log("[menu] database problem", error);
      return res.status(500).json({ error: "Could not read menu" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
