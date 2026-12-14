import type { NextApiRequest, NextApiResponse } from "next";

// Is the cafe open right now? (8 am to 8 pm)
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const now = new Date();
  const isOpen = now.getHours() >= 8 && now.getHours() < 20;

  return res.status(200).json({
    serverTime: now.toLocaleTimeString(),
    isOpen,
    message: isOpen ? "Come in!" : "Sorry, we are closed",
  });
}