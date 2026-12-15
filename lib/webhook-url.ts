import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export async function isPublicHttpsTarget(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || isIP(host)) return false;
    const addresses = await lookup(host, { all: true, verbatim: true });
    if (!addresses.length) return false;
    return addresses.every(({ address, family }) => {
      if (family === 4) {
        const [a, b] = address.split(".").map(Number);
        return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)));
      }
      const normalized = address.toLowerCase();
      return normalized !== "::1" && !normalized.startsWith("::ffff:") && !normalized.startsWith("fc") && !normalized.startsWith("fd") && !normalized.startsWith("fe8") && !normalized.startsWith("fe9") && !normalized.startsWith("fea") && !normalized.startsWith("feb");
    });
  } catch { return false; }
}
