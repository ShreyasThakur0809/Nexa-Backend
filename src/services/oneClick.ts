import axios from "axios";
import { config } from "../config/config";
import type { OneClickQuote } from "../types";
import { toStringSafe } from "../utils/helpers";

/**
 * Calls NEAR Intents 1Click API to get a swap/bridge quote.
 * Adjust the endpoint path if your 1Click instance differs.
 */
export async function getOneClickQuote(params: {
  fromToken: string;                                 // e.g., "nep141:wrap.near"
  toToken: string;                                   // e.g., "nep141:usdc.bridge.near"
  inputAmount: string;                               // user amount
  depositType: "ORIGIN_CHAIN" | "INTENTS";
  recipientType: "ORIGIN_CHAIN" | "INTENTS";
}): Promise<OneClickQuote> {
  const body = {
    fromToken: params.fromToken,
    toToken: params.toToken,
    amount: params.inputAmount,
    depositType: params.depositType,
    recipientType: params.recipientType,
    refundTo: config.refundAddress
  };

  const { data } = await axios.post(`${config.oneClickBase}/quote`, body, {
    headers: { "Content-Type": "application/json" },
    timeout: 15000
  });

  const outputAmount = toStringSafe(data?.outputAmount);
  const depositAddress = toStringSafe(data?.depositAddress);

  if (!outputAmount || !depositAddress) {
    throw new Error("Invalid 1Click quote response");
  }

  return {
    depositType: params.depositType,
    recipientType: params.recipientType,
    fromToken: body.fromToken,
    toToken: body.toToken,
    inputAmount: body.amount,
    outputAmount,
    depositAddress,
    refundTo: body.refundTo
  };
}
