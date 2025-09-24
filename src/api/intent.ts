// src/api/intent.ts
import { Router, Request, Response } from "express";
import { buildIntent } from "../services/intentBuilder";
import { toCanonical } from "../utils/tokenMap";
import { getOneClickQuote } from "../services/oneClick";
import type { RankedPool } from "../types";

const router = Router();

router.post("/intent", async (req: Request, res: Response) => {
  const { user, amount, fromToken, fromChain, winner } = req.body as {
    user: string;
    amount: string;
    fromToken: string;
    fromChain: string;
    winner: RankedPool;
  };

  if (!user || !amount || !fromToken || !fromChain || !winner) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const intent = buildIntent({ user, amount, fromToken, fromChain, winner });

    // map to canonical asset IDs for 1Click
    const originAsset = toCanonical(fromToken);
    const destinationAsset = toCanonical(winner.token);

    // IMPORTANT: 1Click expects amount in the token's base unit format.
    // For NEAR native amounts you might need to convert to yocto (10^24) if required.
    // Many 1Click endpoints accept decimal string (check their docs). For safety use string amount as passed.
    const quote = await getOneClickQuote({
      originAsset,
      destinationAsset,
      amount: String(amount),
      refundTo: user,
      recipient: user
    });

    return res.json({ ...intent, quote });
  } catch (err: any) {
    console.error("Error in /intent:", err?.message || err);
    return res.status(500).json({ error: `Failed to build intent: ${err?.message || "unknown"}` });
  }
});

export default router;
