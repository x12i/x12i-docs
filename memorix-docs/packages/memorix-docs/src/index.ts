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

/** Pre-wired Memorix knowledge SDK. Install as a **devDependency** only. */
export const memorixDocs: EbooksSdk = createDocifySdk({
  catalog: catalog as any,
  useCases: useCases as any,
  site: site as any,
  manifest: manifest as any,
  files,
  knowledge: knowledge as any,
  search: search as any,
});

/** @deprecated Use memorixDocs */
export const memorixEbooks = memorixDocs;

export { catalog, useCases, site, manifest, files, knowledge, search };
export default memorixDocs;
