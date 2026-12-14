import type { NextApiRequest, NextApiResponse } from "next";

// server health check
export default function health(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  return res.status(200).json({
    status: "OK",
    app: "Cafedesk",
  });
}
