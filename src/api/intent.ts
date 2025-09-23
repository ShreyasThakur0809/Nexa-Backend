import { Router, Request, Response } from "express";
import type { Intent, RankedPool } from "../types";
import { buildIntent } from "../services/intentBuilder";
import { getOneClickQuote } from "../services/oneClick";

const router = Router();

/**
 * POST /intent
 * Body: { user, amount, fromToken, fromChain, winner }
 * Returns: intent + quote (with depositAddress)
 */
router.post(
  "/intent",
  async (req: Request, res: Response<(Intent & { quote: unknown }) | { error: string }>) => {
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
      // Build plan (logical steps)
      const intent = buildIntent({ user, amount, fromToken, fromChain, winner });

      // 1Click quote (INTENTS -> INTENTS path for NEAR-native swap/deposit)
      // Map human token to canonical id if needed; for MVP, simple prefix works.
      const fromCanonical = `nep141:${fromToken.toLowerCase()}`;
      const toCanonical = `nep141:${winner.token.toLowerCase()}`;

      const quote = await getOneClickQuote({
        fromToken: fromCanonical,
        toToken: toCanonical,
        inputAmount: amount,
        depositType: "INTENTS",
        recipientType: "INTENTS"
      });

      return res.json({ ...intent, quote });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e);
      return res.status(500).json({ error: "Failed to build intent with quote" });
    }
  }
);

export default router;
