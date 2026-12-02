/** Hybrid collections for the docifier center. Names stay off backups `mb_*` and the default graph. */
export const COLLECTIONS = {
  packages: "docify_packages",
  files: "docify_files",
  objectTypes: "docify_object_types",
  nodes: "docify_nodes",
  edges: "docify_edges",
} as const;

export const DEFAULT_GRAPH_ID = "docify";
