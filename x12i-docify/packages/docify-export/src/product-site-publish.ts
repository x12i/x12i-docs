/**
 * Map product-site publish config onto createDocifyPublisher (FR-11 / PUBLISHING.md).
 */
import type { ProductSiteModel } from "@x12i/docify-core";
import {
  createDocifyPublisher,
  type Publisher,
  type PublisherDeps,
} from "./publish.js";

/** Shared Cloudflare account used by Memorix docs (fallback when env unset). */
export const DEFAULT_X12I_CLOUDFLARE_ACCOUNT_ID =
  "f3ad7fe7ee103c7d02672f012aefb100";

export type BuildProductSitePublishConfigOptions = {
  /** Product display name (DocifyConfig.product.name). */
  productName?: string;
  /** Product slug (DocifyConfig.product.slug). Defaults to model.config.product. */
  productSlug?: string;
  /** Cloudflare account id. Defaults to CLOUDFLARE_ACCOUNT_ID / CF_ACCOUNT_ID / Memorix account. */
  accountId?: string;
  /** Extra smoke paths beyond `/`. */
  smokePaths?: string[];
  productionBranch?: string;
};

/**
 * Build a DocifyConfig-shaped object that createDocifyPublisher can consume for
 * a product mini-site deploy (dist/product-site → {subdomain}.{baseDomain}).
 */
export function buildProductSitePublishConfig(
  model: ProductSiteModel,
  distDir: string,
  opts: BuildProductSitePublishConfigOptions = {},
): {
  product: { name: string; slug: string };
  content: { root: string };
  build: { outputDir: string };
  publish: {
    provider: "cloudflare-pages";
    projectName: string;
    productionBranch: string;
    accountId: string;
    hostnameOverride: string;
    smokePaths: string[];
  };
} {
  const pub = model.config.publish;
  if (!pub.enabled) {
    throw new Error(
      "product-site publish is disabled (publish.enabled: false). Enable it in data/product-site.json.",
    );
  }
  const accountId =
    opts.accountId ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    process.env.CF_ACCOUNT_ID ||
    DEFAULT_X12I_CLOUDFLARE_ACCOUNT_ID;
  const slug =
    opts.productSlug ||
    model.config.product.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  return {
    product: {
      name: opts.productName || model.config.productName,
      slug,
    },
    content: { root: "." },
    build: { outputDir: distDir },
    publish: {
      provider: "cloudflare-pages",
      projectName: pub.projectName,
      productionBranch: opts.productionBranch || "main",
      accountId,
      hostnameOverride: pub.hostname,
      smokePaths: opts.smokePaths?.length ? opts.smokePaths : ["/", "/assets/product-site.css"],
    },
  };
}

export function createProductSitePublisher(
  model: ProductSiteModel,
  distDir: string,
  deps: PublisherDeps & BuildProductSitePublishConfigOptions = {},
): Publisher {
  const {
    productName,
    productSlug,
    accountId,
    smokePaths,
    productionBranch,
    ...publisherDeps
  } = deps;
  const config = buildProductSitePublishConfig(model, distDir, {
    productName,
    productSlug,
    accountId,
    smokePaths,
    productionBranch,
  });
  return createDocifyPublisher(config, publisherDeps);
}
