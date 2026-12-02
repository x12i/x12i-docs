import type { ObjectTypeDefinition } from "@x12i/nexum";

const recordKinds = [
  "concept",
  "guide",
  "scenario",
  "decision",
  "glossary",
  "visual",
  "diagram",
  "plantuml",
  "tutorial",
  "example",
  "sample-data",
  "ui-client",
  "api",
  "relationship",
  "use-case",
] as const;

function definition(id: string, name: string): ObjectTypeDefinition {
  return {
    id,
    name,
    idPath: "$.id",
    labelPath: "$.title",
    version: "1",
    relationMappings: [
      {
        path: "$.parentId",
        relation: "contains",
        targetObjectType: "knowledge-package",
        cardinality: "one",
      },
      {
        path: "$.relatedTo",
        relation: "related_to",
        targetObjectType: "concept",
        cardinality: "many",
      },
    ],
  };
}

/** Nexum object types for the docifier catalog. The Node SDK has no registry, so we keep them here. */
export const DOCIFIER_OBJECT_TYPES: ObjectTypeDefinition[] = [
  {
    id: "knowledge-package",
    name: "Knowledge package",
    idPath: "$.id",
    labelPath: "$.title",
    version: "1",
  },
  definition("book", "Book"),
  ...recordKinds.map((id) => definition(id, id)),
];
