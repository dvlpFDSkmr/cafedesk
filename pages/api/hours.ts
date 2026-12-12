import type { NextApiRequest, NextApiResponse } from "next";

// server running live ?
export default function hours(req: NextApiRequest, res: NextApiResponse) {
  const now = new Date();
  const hour = now.getHours();
  const isOpen: boolean = hour >= 8 && hour < 20;

  console.log("Step 3: handler started");
  console.log(`Method : ${req.method}, url : ${req.url}`)
  console.log(`Step 4: work done. Hour is", ${hour}, "open?",${isOpen}`);

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  return res.status(200).json({
    serverTime: now.toLocaleTimeString(),
    isOpen,
    message: isOpen ? "Come in !" : "Sorry we are closed",
  });
}
