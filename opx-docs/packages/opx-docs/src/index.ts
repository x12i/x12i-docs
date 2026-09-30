import { createDocifySdk, type EbooksSdk } from "@x12i/docify-sdk";
import {
  catalog,
  useCases,
  site,
  manifest,
  files,
  knowledge,
  search,
} from "./generated/bundle.js";

/** Pre-wired OpX knowledge SDK. Install as a **devDependency** only. */
export const opxDocs: EbooksSdk = createDocifySdk({
  catalog: catalog as any,
  useCases: useCases as any,
  site: site as any,
  manifest: manifest as any,
  files,
  knowledge: knowledge as any,
  search: search as any,
});

export { catalog, useCases, site, manifest, files, knowledge, search };
export default opxDocs;
