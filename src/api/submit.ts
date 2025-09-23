import { Router, Request, Response } from "express";

/**
 * MVP submit:
 * We don't auto-broadcast on-chain here.
 * The front-end sends funds to the 1Click `depositAddress` using the user's NEAR wallet.
 * This endpoint can be used to log/acknowledge the action, or later to integrate a verifier call.
 */
const router = Router();

router.post("/submit", async (req: Request, res: Response<{ ok: true } | { error: string }>) => {
  try {
    // No-op for MVP (you could log req.body.intent/quote/txHash if you want)
    return res.json({ ok: true });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    return res.status(500).json({ error: "Failed to submit intent" });
  }
});

export default router;
