import { describe, expect, it } from "vitest";
import {
  PlantUmlSchema,
  definePlantUml,
  extractPlantUmlCode,
  loadProductSite,
  validateProductSite,
} from "./index.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scaffold = join(
  here,
  "..",
  "..",
  "docify-mini-site",
  "scaffold",
  "product-site",
);

describe("PlantUmlSchema", () => {
  it("requires meaningful textAlternative", () => {
    expect(() =>
      PlantUmlSchema.parse({
        id: "x",
        title: "X",
        summary: "s",
        textAlternative: "short",
        howToRead: "top to bottom",
        code: "@startuml\nA -> B\n@enduml",
      }),
    ).toThrow();
  });

  it("accepts a valid diagram", () => {
    const d = definePlantUml({
      plantuml: [
        {
          id: "auth-flow",
          title: "Auth",
          summary: "Login sequence",
          textAlternative:
            "Client posts credentials and receives a JWT from the auth service.",
          howToRead: "Top to bottom",
          code: "@startuml\nClient -> Auth: login\n@enduml",
        },
      ],
    });
    expect(d.plantuml[0]!.id).toBe("auth-flow");
  });

  it("extracts fenced plantuml code", () => {
    expect(
      extractPlantUmlCode("```plantuml\n@startuml\nA->B\n@enduml\n```"),
    ).toContain("@startuml");
  });
});

describe("product-site scaffold", () => {
  it("loads and validates the scaffold tree", () => {
    const model = loadProductSite(scaffold);
    const result = validateProductSite(model);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(model.pages.some((p) => p.route === "/" && p.kind === "home")).toBe(
      true,
    );
    expect(
      model.pages
        .flatMap((p) => p.sections)
        .some((s) => s.type === "plantuml"),
    ).toBe(true);
  });
});
