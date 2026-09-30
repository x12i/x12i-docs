import { describe, expect, it } from "vitest";
import {
  buildProductSitePublishConfig,
  DEFAULT_X12I_CLOUDFLARE_ACCOUNT_ID,
} from "./product-site-publish.js";
import type { ProductSiteModel } from "@x12i/docify-core";

function sampleModel(
  overrides: Partial<ProductSiteModel["config"]["publish"]> = {},
): ProductSiteModel {
  return {
    config: {
      version: 1,
      product: "memorix",
      productName: "Memorix",
      tagline: "Operational memory",
      description: "Memorix product site",
      logoText: "memorix",
      primaryCta: { label: "Get started", href: "/install" },
      nav: [],
      footerLinks: [],
      brand: {
        accent: "#4F6BED",
        accentDim: "#1E2A5A",
        bg: "#0A0B0E",
        surface: "#111318",
        surface2: "#1A1F2A",
        border: "#232830",
        text: "#E8EAED",
        muted: "#6B7280",
        danger: "#FF6B6B",
        warning: "#F59E0B",
        fontSans: "Inter, system-ui, sans-serif",
        fontMono: "'JetBrains Mono', ui-monospace, monospace",
      },
      publish: {
        enabled: true,
        provider: "cloudflare-pages",
        projectName: "memorix-site",
        baseDomain: "x12i.com",
        subdomain: "memorix",
        hostname: "memorix.x12i.com",
        ...overrides,
      },
      seo: {
        titleTemplate: "{page} — {productName}",
        defaultTitle: "{productName} — {tagline}",
      },
    },
    pages: [],
    features: [],
    stories: [],
    values: [],
    faq: [],
    guides: [],
    commands: [],
  };
}

describe("buildProductSitePublishConfig", () => {
  it("maps product-site publish onto DocifyConfig shape", () => {
    const cfg = buildProductSitePublishConfig(
      sampleModel(),
      "/tmp/dist/product-site",
      { accountId: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" },
    );
    expect(cfg.product).toEqual({ name: "Memorix", slug: "memorix" });
    expect(cfg.build.outputDir).toBe("/tmp/dist/product-site");
    expect(cfg.publish.projectName).toBe("memorix-site");
    expect(cfg.publish.hostnameOverride).toBe("memorix.x12i.com");
    expect(cfg.publish.accountId).toBe("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
    expect(cfg.publish.smokePaths[0]).toBe("/");
  });

  it("falls back to default x12i account id", () => {
    const prev = process.env.CLOUDFLARE_ACCOUNT_ID;
    const prevCf = process.env.CF_ACCOUNT_ID;
    delete process.env.CLOUDFLARE_ACCOUNT_ID;
    delete process.env.CF_ACCOUNT_ID;
    try {
      const cfg = buildProductSitePublishConfig(
        sampleModel(),
        "/tmp/out",
      );
      expect(cfg.publish.accountId).toBe(DEFAULT_X12I_CLOUDFLARE_ACCOUNT_ID);
    } finally {
      if (prev !== undefined) process.env.CLOUDFLARE_ACCOUNT_ID = prev;
      if (prevCf !== undefined) process.env.CF_ACCOUNT_ID = prevCf;
    }
  });

  it("throws when publish.enabled is false", () => {
    expect(() =>
      buildProductSitePublishConfig(
        sampleModel({ enabled: false }),
        "/tmp/out",
      ),
    ).toThrow(/publish.enabled: false/);
  });
});
