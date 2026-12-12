import type { NextApiRequest, NextApiResponse } from "next";

export default function hours(req: NextApiRequest, res: NextApiResponse) {
  const now = new Date();
  const hour = now.getHours();
  const isOpen: boolean = hour >= 8 && hour < 20;

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  return res.status(200).json({
    serverTime: now.toLocaleTimeString(),
    isOpen,
    message: isOpen ? "Come in !" : "Sorry we are closed",
  });
}
