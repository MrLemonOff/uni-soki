import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";

const blocked = { 4: new net.BlockList(), 6: new net.BlockList() };
for (const [ip, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]]) blocked[4].addSubnet(ip, bits, "ipv4");
for (const [ip, bits] of [["::", 127], ["::ffff:0:0", 96], ["64:ff9b::", 96], ["100::", 64], ["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]]) blocked[6].addSubnet(ip, bits, "ipv6");

const isPublic = (ip) => {
  const kind = net.isIP(ip);
  return kind !== 0 && !blocked[kind].check(ip, kind === 6 ? "ipv6" : "ipv4");
};

function lookup(host, options, done) {
  dns.lookup(host, { ...options, all: true }, (error, list) => {
    if (error) return done(error);
    const good = list.filter((a) => isPublic(a.address));
    if (!good.length || good.length !== list.length) return done(new Error("address"));
    return options.all ? done(null, good) : done(null, good[0].address, good[0].family);
  });
}

export function webUrl(input) {
  try {
    const url = new URL(String(input));
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.href.length > 2000) return null;
    if (url.port && !["80", "443"].includes(url.port)) return null;
    const host = url.hostname.replace(/^\[|\]$/g, "");
    if (net.isIP(host) ? !isPublic(host) : !host.includes(".") || /\.(local|internal|localhost|lan|home)$/i.test(host)) return null;
    return url;
  } catch {
    return null;
  }
}

function once(url, { max, timeout, method, accept }) {
  return new Promise((resolve, reject) => {
    const lib = url.protocol === "https:" ? https : http;
    const req = lib.request(url, { method, lookup, timeout, headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)", Accept: accept, "Accept-Language": "fr,en;q=0.8,ar;q=0.6", "Accept-Encoding": "identity" } }, (res) => {
      const chunks = [];
      let size = 0;
      const end = () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks), cut: size > max });
      if (method === "HEAD" || (res.statusCode >= 300 && res.statusCode < 400)) {
        res.destroy();
        end();
        return;
      }
      res.on("data", (c) => {
        size += c.length;
        chunks.push(c);
        if (size > max) {
          res.destroy();
          end();
        }
      });
      res.on("end", end);
      res.on("error", reject);
    });
    const hard = setTimeout(() => req.destroy(new Error("timeout")), timeout * 1.5);
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.on("close", () => clearTimeout(hard));
    req.end();
  });
}

export async function fetchSafe(input, { max = 600_000, timeout = 5000, method = "GET", accept = "text/html,application/xhtml+xml" } = {}) {
  let url = webUrl(input);
  for (let i = 0; url && i < 4; i += 1) {
    const res = await once(url, { max, timeout, method, accept });
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      url = webUrl(new URL(res.headers.location, url).href);
      continue;
    }
    return { ...res, url: url.href };
  }
  return null;
}
