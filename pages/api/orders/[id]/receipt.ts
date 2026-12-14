import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

// A plain text receipt, to practice res.send()
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const id = Number(req.query.id);
  if (!Number.isInteger(id)) {
    return res.status(400).send("Id must be a number");
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) {
    return res.status(404).send("Order not found");
  }

  let text = `CafeDesk Receipt\nOrder #${order.id}\nCustomer: ${order.customer}\nStatus: ${order.status}\n\n`;
  for (const line of order.items) {
    text += `${line.name} x ${line.qty} = Rs ${line.price * line.qty}\n`;
  }
  text += `\nTOTAL: Rs ${order.total}\n`;

  // send data as text
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  return res.status(200).send(text);
}
