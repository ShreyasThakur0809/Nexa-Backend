import "dotenv/config";
import express from "express";
import cors from "cors";
import { config } from "./config/config";
import yieldsRouter from "./api/yields";
import intentRouter from "./api/intent";
import submitRouter from "./api/submit";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true, ts: Date.now() }));

app.use("/", yieldsRouter);
app.use("/", intentRouter);
app.use("/", submitRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`nexa-backend listening on http://localhost:${config.port}`);
});
export default app;