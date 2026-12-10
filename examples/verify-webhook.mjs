// Verify a CleanNoise completion webhook (Standard Webhooks format) in Node.js.
import { createHmac, timingSafeEqual } from "node:crypto";

// secret: your key's webhook secret ("whsec_..."); rawBody: the exact request body string
export function verify(secret, headers, rawBody, toleranceSec = 300) {
  const id = headers["webhook-id"];
  const ts = headers["webhook-timestamp"];
  if (Math.abs(Date.now() / 1000 - Number(ts)) > toleranceSec) return false; // replay guard
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64url");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${rawBody}`).digest("base64");
  return headers["webhook-signature"].split(" ").some((s) => {
    const [v, sig] = s.split(",");
    return v === "v1" && sig && Buffer.byteLength(sig) === Buffer.byteLength(expected) &&
      timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  });
}
