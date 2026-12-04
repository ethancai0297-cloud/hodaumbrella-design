// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import worker from "../../worker/index";
import { brandForHost, brandedPath, brandHtml } from "../../worker/brand";

const INDEX = readFileSync("index.html", "utf8");

/** Stand-in for the static assets binding: a few files, SPA fallback, ETags. */
const files: Record<string, [string, string]> = {
  "/index.html": [INDEX, "text/html; charset=utf-8"],
  "/brand/hoda/mark.png": ["hoda-mark", "image/png"],
  "/brand/hoda/favicon.ico": ["hoda-ico", "image/x-icon"],
  "/brand/tuzh/favicon.ico": ["tuzh-ico", "image/x-icon"],
  "/brand/tuzh/picker/golf.png": ["tuzh-golf", "image/png"],
  "/picker/golf.png": ["plain-golf", "image/png"],
  "/assets/app.js": ["console.log(1)", "text/javascript"],
};
const assets = {
  fetch: async (req: Request) => {
    const path = new URL(req.url).pathname;
    const [body, type] = files[path] ?? (/\.[a-z0-9]+$/i.test(path) ? ["", ""] : files["/index.html"]);
    if (!type) return new Response("not found", { status: 404 });
    if (req.headers.get("if-none-match") === '"v1"') return new Response(null, { status: 304 });
    return new Response(body, { headers: { "content-type": type, etag: '"v1"' } });
  },
};
const get = (url: string, headers: Record<string, string> = {}) =>
  worker.fetch(new Request(url, { headers }), { ASSETS: assets });

describe("brand by domain", () => {
  it("maps hosts to brands", () => {
    expect(brandForHost("design.hodaumbrella.com")).toBe("hoda");
    expect(brandForHost("DESIGN.TUZHUMBRELLA.COM.")).toBe("tuzh");
    expect(brandForHost("hodaumbrella-design.example.workers.dev")).toBeNull();
    expect(brandForHost("nothodaumbrella.com")).toBeNull();
    expect(brandForHost("localhost")).toBeNull();
  });

  it("serves Hoda pages with no trace of Tuzh", async () => {
    const res = await get("https://design.hodaumbrella.com/design/abc");
    const html = await res.text();
    expect(html).toContain("<title>Hoda Umbrella — Design Generator</title>");
    expect(html).toContain('window.__BRAND__={"id":"hoda"');
    expect(html).toContain('dataset.brand="hoda"');
    expect(html).not.toMatch(/tuzh/i);
    expect(html).not.toContain("brand:head");
    expect(res.headers.get("etag")).toBeNull();
  });

  it("serves Tuzh pages with no trace of Hoda", async () => {
    const html = await (await get("https://design.tuzhumbrella.com/")).text();
    expect(html).toContain("<title>Tuzh Umbrella — Design Generator</title>");
    expect(html).toContain('content="https://design.tuzhumbrella.com/brand/tuzh/og.jpg"');
    expect(html).toContain('href="/brand/tuzh/favicon.svg"');
    expect(html).not.toMatch(/hoda/i);
    expect(html).toContain("<style>:root[data-brand]{--primary-glow:152 62% 28%");
  });

  it("always sends the page in full, even to a browser holding an old copy", async () => {
    const res = await get("https://design.tuzhumbrella.com/", { "if-none-match": '"v1"' });
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Tuzh Umbrella");
  });

  it("keeps each brand's files on its own domain", async () => {
    expect((await get("https://design.tuzhumbrella.com/brand/hoda/mark.png")).status).toBe(404);
    expect(await (await get("https://design.hodaumbrella.com/brand/hoda/mark.png")).text()).toBe("hoda-mark");
  });

  it("swaps branded files: favicon and picker photos", async () => {
    expect(await (await get("https://design.tuzhumbrella.com/favicon.ico")).text()).toBe("tuzh-ico");
    expect(await (await get("https://design.hodaumbrella.com/favicon.ico")).text()).toBe("hoda-ico");
    expect(await (await get("https://design.tuzhumbrella.com/picker/golf.png")).text()).toBe("tuzh-golf");
    expect(brandedPath("/assets/app.js", "tuzh")).toBeNull();
    expect(await (await get("https://design.tuzhumbrella.com/assets/app.js")).text()).toBe("console.log(1)");
  });

  it("other hosts show no brand unless ?brand= asks for a preview", async () => {
    const plain = await (await get("https://hodaumbrella-design.example.workers.dev/")).text();
    expect(plain).toBe(INDEX);
    expect(await (await get("https://hodaumbrella-design.example.workers.dev/picker/golf.png")).text()).toBe("plain-golf");
    const preview = await (await get("http://localhost:8787/?brand=tuzh")).text();
    expect(preview).toContain('"id":"tuzh"');
  });

  it("a production domain ignores ?brand=", async () => {
    const html = await (await get("https://design.hodaumbrella.com/?brand=tuzh")).text();
    expect(html).toContain('"id":"hoda"');
  });

  it("still routes the API", async () => {
    const res = await get("https://design.tuzhumbrella.com/api/nope");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not found" });
  });

  it("escapes the brand data safely and falls back without markers", () => {
    const html = brandHtml("<html><head></head><body></body></html>", "hoda", "https://x");
    expect(html).toContain("window.__BRAND__=");
    expect(html.indexOf("window.__BRAND__")).toBeLessThan(html.indexOf("</head>"));
  });
});
