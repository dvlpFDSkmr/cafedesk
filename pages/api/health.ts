import type { NextApiRequest, NextApiResponse } from "next";

// server health check
export default function health(req: NextApiRequest, res: NextApiResponse) {
  console.log(`[health] request arrived`);

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method is not valid" });
  }

  console.log(`[health] sending response`);
  
  return res.status(200).json({
    status: "OK",
    app: "Cafedesk",
  });
}
