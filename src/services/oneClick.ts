// src/services/oneClick.ts
import axios from "axios";

const BASE = process.env.ONECLICK_BASE!;
const TOKEN = process.env.ONECLICK_TOKEN!;

if (!BASE || !TOKEN) {
  console.warn("ONECLICK_BASE or ONECLICK_TOKEN not configured - 1Click calls will fail.");
}

export async function getOneClickQuote(params: {
  originAsset: string;
  destinationAsset: string;
  amount: string;      // raw amount in token base units (follow 1Click expectations)
  refundTo: string;    // NEAR account id to refund if failure
  recipient: string;   // final recipient NEAR account id
}) {
  const body = {
    originAsset: params.originAsset,
    destinationAsset: params.destinationAsset,
    amount: params.amount,
    refundTo: params.refundTo,
    recipient: params.recipient,
    slippageTolerance: "0.01", // 1% default
    dry: false
  };

  const res = await axios.post(`${BASE}/v0/quote`, body, {
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    timeout: 20000
  });
  return res.data; // contains depositAddress, depositMemo (optional), output amounts...
}

export async function getStatus(depositAddress: string, depositMemo?: string) {
  const res = await axios.get(`${BASE}/v0/status`, {
    params: { depositAddress, depositMemo },
    headers: { Authorization: `Bearer ${TOKEN}` },
    timeout: 10000
  });
  return res.data;
}

/**
 * Optional: submit deposit tx to speed solver confirmation.
 * Input shape: { txHash, depositAddress, depositMemo? }
 */
export async function submitDepositTx(payload: { txHash: string; depositAddress: string; depositMemo?: string }) {
  const res = await axios.post(`${BASE}/v0/deposit/submit`, payload, {
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    timeout: 10000
  });
  return res.data;
}
