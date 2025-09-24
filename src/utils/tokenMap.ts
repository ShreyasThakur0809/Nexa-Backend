// src/utils/tokenMap.ts
export const TOKEN_MAP: Record<string, string> = {
  NEAR: "nep141:wrap.near",                  // wNEAR (mainnet)
  USDC: "nep141:usdc.fakes.mainnet.near",    // <-- replace with real ID from /v0/tokens
  USDT: "nep141:usdt.tether-token.near",     // <-- replace with real ID
  WETH: "nep141:eth.omft.mainnet.near"       // <-- replace with real ID
};

// Optional aliases so user can type ETH or USDC.E etc.
const ALIAS: Record<string, string> = {
  ETH: "WETH",
  "USDC.E": "USDC"
};

export function toCanonical(token: string): string {
  const key = (ALIAS[token.toUpperCase()] || token.toUpperCase());
  if (!TOKEN_MAP[key]) {
    throw new Error(`Token mapping not found for ${token}. Please update TOKEN_MAP using /v0/tokens output.`);
  }
  return TOKEN_MAP[key];
}
