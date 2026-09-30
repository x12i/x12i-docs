export declare const catalog: {
    readonly roles: readonly [{
        readonly id: "developers";
        readonly label: "Developers";
        readonly tagline: "Wire the platform";
        readonly description: "Engineers who depend on @x12i/docify-* packages, ship product docs libraries, and publish knowledge SDKs.";
    }, {
        readonly id: "builders";
        readonly label: "Builders";
        readonly tagline: "Author the library";
        readonly description: "Content authors who write BOOK.md, site-pages, catalog entries, and use-case paths — without forking theme or web UI.";
    }];
    readonly families: readonly [{
        readonly id: "docify";
        readonly name: "x12i-docify";
        readonly tagline: "Product site + docs + knowledge packs — one design system across monorepos.";
        readonly description: "Shared platform packages and this dogfooded docs library that documents them.";
        readonly color: "#16324f";
    }];
    readonly books: readonly [{
        readonly id: "00-platform-overview";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers", "builders"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-00";
        readonly title: "Platform Overview";
        readonly subtitle: "Humans and agents, one library";
        readonly blurb: "What x12i-docify is, who it serves, and how product libraries plug in without forking UI.";
        readonly tags: readonly ["platform", "start-here", "overview"];
        readonly color: "#16324f";
        readonly dir: "00-platform-overview";
    }, {
        readonly id: "01-packages";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-01";
        readonly title: "Packages";
        readonly subtitle: "The @x12i/docify-* map";
        readonly blurb: "Core, theme, render, export, SDK, web, and screenshots — what each package owns.";
        readonly tags: readonly ["packages", "npm", "platform"];
        readonly color: "#1f6e5c";
        readonly dir: "01-packages";
    }, {
        readonly id: "02-authoring";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers", "builders"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-02";
        readonly title: "Authoring a Library";
        readonly subtitle: "Books, data, site-pages, build";
        readonly blurb: "Recipe to ship a product docs library: BOOK.md layout, data/*.json, site-pages, and the build pipeline.";
        readonly tags: readonly ["authoring", "content", "getting-started"];
        readonly color: "#a5710f";
        readonly dir: "02-authoring";
    }, {
        readonly id: "03-for-humans";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers", "builders"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-03";
        readonly title: "For Humans";
        readonly subtitle: "The web app path";
        readonly blurb: "How people use @x12i/docify-web — roles, use cases, catalog, chapter reader, downloads.";
        readonly tags: readonly ["humans", "web", "reader"];
        readonly color: "#b14a2c";
        readonly dir: "03-for-humans";
        readonly buildersPrimary: true;
    }, {
        readonly id: "04-for-agents";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-04";
        readonly title: "For Agents";
        readonly subtitle: "Markdown + knowledge SDK";
        readonly blurb: "MD packs, chapter indexes, agent-manifest.json, and createEbooksSdk — install knowledge as a devDependency.";
        readonly tags: readonly ["agents", "sdk", "markdown"];
        readonly color: "#5b3d8f";
        readonly dir: "04-for-agents";
    }, {
        readonly id: "05-design";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers", "builders"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-05";
        readonly title: "Design System";
        readonly subtitle: "One look across monorepos";
        readonly blurb: "Shared theme tokens and surfaces — products change naming and content only.";
        readonly tags: readonly ["design", "theme", "brand"];
        readonly color: "#16324f";
        readonly dir: "05-design";
    }, {
        readonly id: "06-getting-started-and-tutorials";
        readonly familyId: "docify";
        readonly audiences: readonly ["developers", "builders"];
        readonly status: "available";
        readonly kicker: "CASE FILE · DOC-06";
        readonly title: "Getting Started & Tutorials";
        readonly subtitle: "Install, run, author, publish";
        readonly blurb: "Start here — why agents install @x12i/docify as a devDependency, the authoring order, and hands-on tutorials.";
        readonly tags: readonly ["getting-started", "tutorials", "install", "start-here"];
        readonly color: "#1f6e5c";
        readonly dir: "06-getting-started-and-tutorials";
    }];
};
export declare const useCases: {
    readonly useCases: readonly [{
        readonly id: "orient-docify";
        readonly title: "Orient on x12i-docify";
        readonly goal: "Understand the dual-audience platform and where product libraries fit.";
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["platform", "start-here"];
        readonly path: readonly [{
            readonly bookId: "00-platform-overview";
            readonly audience: "developers";
            readonly chapters: readonly ["the-central-idea", "1-what-x12i-docify-is", "2-layers", "4-where-to-go-next"];
        }];
        readonly alsoSee: readonly ["00-platform-overview"];
        readonly prerequisites: readonly [];
        readonly successCriteria: readonly [];
        readonly nextUseCases: readonly [];
        readonly scenarioIds: readonly [];
        readonly guideIds: readonly [];
        readonly troubleshooting: readonly [];
    }, {
        readonly id: "map-packages";
        readonly title: "Map the @x12i/docify-* packages";
        readonly goal: "Know which package owns schemas, theme, render, export, SDK, web, and screenshots.";
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["packages", "npm"];
        readonly path: readonly [{
            readonly bookId: "01-packages";
            readonly audience: "developers";
            readonly chapters: readonly ["1-package-table", "2-dependency-shape", "3-publish-and-install"];
        }];
        readonly alsoSee: readonly ["01-packages"];
        readonly prerequisites: readonly [];
        readonly successCriteria: readonly [];
        readonly nextUseCases: readonly [];
        readonly scenarioIds: readonly [];
        readonly guideIds: readonly [];
        readonly troubleshooting: readonly [];
    }, {
        readonly id: "wire-product-library";
        readonly title: "Wire a product docs library";
        readonly goal: "Add books, data/*.json, site-pages, and build scripts in another monorepo without forking theme or web.";
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["authoring", "getting-started"];
        readonly path: readonly [{
            readonly bookId: "02-authoring";
            readonly audience: "developers";
            readonly chapters: readonly ["1-recipe", "2-content-layout", "3-data-contracts", "4-build-pipeline"];
        }];
        readonly alsoSee: readonly ["02-authoring", "05-design"];
        readonly prerequisites: readonly [];
        readonly successCriteria: readonly [];
        readonly nextUseCases: readonly [];
        readonly scenarioIds: readonly [];
        readonly guideIds: readonly [];
        readonly troubleshooting: readonly [];
    }, {
        readonly id: "ship-human-site";
        readonly title: "Ship the human web app";
        readonly goal: "Build and serve dist/web with roles, use cases, catalog, and chapter reader.";
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["humans", "web"];
        readonly path: readonly [{
            readonly bookId: "03-for-humans";
            readonly audience: "developers";
            readonly chapters: readonly ["1-best-form-for-humans", "2-typical-flow", "3-what-the-bundle-emits"];
        }];
        readonly alsoSee: readonly ["03-for-humans"];
        readonly prerequisites: readonly [];
        readonly successCriteria: readonly [];
        readonly nextUseCases: readonly [];
        readonly scenarioIds: readonly [];
        readonly guideIds: readonly [];
        readonly troubleshooting: readonly [];
    }, {
        readonly id: "ship-agent-packs";
        readonly title: "Ship agent markdown and knowledge SDK";
        readonly goal: "Export MD packs, agent-manifest.json, and a product @…-docs package for npm i -D.";
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["agents", "sdk"];
        readonly path: readonly [{
            readonly bookId: "04-for-agents";
            readonly audience: "developers";
            readonly chapters: readonly ["1-best-form-for-agents", "2-discovery", "3-knowledge-sdk", "4-install-contract"];
        }];
        readonly alsoSee: readonly ["04-for-agents"];
        readonly prerequisites: readonly [];
        readonly successCriteria: readonly [];
        readonly nextUseCases: readonly [];
        readonly scenarioIds: readonly [];
        readonly guideIds: readonly [];
        readonly troubleshooting: readonly [];
    }, {
        readonly id: "keep-one-design";
        readonly title: "Keep one design system";
        readonly goal: "Change product naming and content only — never fork theme or invent a competing palette.";
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["design", "theme"];
        readonly path: readonly [{
            readonly bookId: "05-design";
            readonly audience: "builders";
            readonly chapters: readonly ["1-principle", "2-identity", "3-surfaces", "4-do-not"];
        }];
        readonly alsoSee: readonly ["05-design"];
        readonly prerequisites: readonly [];
        readonly successCriteria: readonly [];
        readonly nextUseCases: readonly [];
        readonly scenarioIds: readonly [];
        readonly guideIds: readonly [];
        readonly troubleshooting: readonly [];
    }];
};
export declare const site: {
    readonly product: "docify";
    readonly brand: "x12i · docify";
    readonly brandAccent: "docify";
    readonly siteUrl: "https://docs.docify.x12i.com";
    readonly knowledgePackage: "@x12i/docify";
    readonly footer: "x12i-docify";
    readonly accent: "oklch(55% 0.15 260)";
    readonly accentAlt: "oklch(60% 0.15 40)";
    readonly productUrl: "https://github.com/x12i/memorix-mono-repo/tree/main/x12i-docify";
    readonly nav: readonly [{
        readonly label: "Getting started";
        readonly href: "/getting-started";
    }, {
        readonly label: "Journey";
        readonly href: "/journey";
    }, {
        readonly label: "Use cases";
        readonly href: "/use-cases";
    }, {
        readonly label: "Catalog";
        readonly href: "/catalog";
    }];
    readonly footerLinks: readonly [{
        readonly label: "Docs home";
        readonly href: "/docs";
    }, {
        readonly label: "Getting started";
        readonly href: "/getting-started";
    }, {
        readonly label: "Journey";
        readonly href: "/journey";
    }, {
        readonly label: "Use cases";
        readonly href: "/use-cases";
    }, {
        readonly label: "Catalog";
        readonly href: "/catalog";
    }, {
        readonly label: "Agents/SDK";
        readonly href: "/agents";
    }, {
        readonly label: "Platform README";
        readonly href: "https://github.com/x12i/memorix-mono-repo/tree/main/x12i-docify";
    }];
};
export declare const manifest: {
    readonly version: 1;
    readonly product: "docify";
    readonly site: "https://docs.docify.x12i.com";
    readonly knowledgePackage: "@x12i/docify";
    readonly roles: readonly ["developers", "builders"];
    readonly books: readonly [{
        readonly id: "00-platform-overview";
        readonly audiences: readonly ["developers", "builders"];
        readonly md: {
            readonly developers: "downloads/books/00-platform-overview/developers.md";
            readonly builders: "downloads/books/00-platform-overview/builders.md";
        };
        readonly pdf: {
            readonly developers: null;
            readonly builders: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/00-platform-overview/developers.chapters.json";
            readonly builders: "downloads/books/00-platform-overview/builders.chapters.json";
        };
    }, {
        readonly id: "01-packages";
        readonly audiences: readonly ["developers"];
        readonly md: {
            readonly developers: "downloads/books/01-packages/developers.md";
        };
        readonly pdf: {
            readonly developers: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/01-packages/developers.chapters.json";
        };
    }, {
        readonly id: "02-authoring";
        readonly audiences: readonly ["developers", "builders"];
        readonly md: {
            readonly developers: "downloads/books/02-authoring/developers.md";
            readonly builders: "downloads/books/02-authoring/builders.md";
        };
        readonly pdf: {
            readonly developers: null;
            readonly builders: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/02-authoring/developers.chapters.json";
            readonly builders: "downloads/books/02-authoring/builders.chapters.json";
        };
    }, {
        readonly id: "03-for-humans";
        readonly audiences: readonly ["developers", "builders"];
        readonly md: {
            readonly developers: "downloads/books/03-for-humans/developers.md";
            readonly builders: "downloads/books/03-for-humans/builders.md";
        };
        readonly pdf: {
            readonly developers: null;
            readonly builders: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/03-for-humans/developers.chapters.json";
            readonly builders: "downloads/books/03-for-humans/builders.chapters.json";
        };
    }, {
        readonly id: "04-for-agents";
        readonly audiences: readonly ["developers"];
        readonly md: {
            readonly developers: "downloads/books/04-for-agents/developers.md";
        };
        readonly pdf: {
            readonly developers: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/04-for-agents/developers.chapters.json";
        };
    }, {
        readonly id: "05-design";
        readonly audiences: readonly ["developers", "builders"];
        readonly md: {
            readonly developers: "downloads/books/05-design/developers.md";
            readonly builders: "downloads/books/05-design/builders.md";
        };
        readonly pdf: {
            readonly developers: null;
            readonly builders: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/05-design/developers.chapters.json";
            readonly builders: "downloads/books/05-design/builders.chapters.json";
        };
    }, {
        readonly id: "06-getting-started-and-tutorials";
        readonly audiences: readonly ["developers", "builders"];
        readonly md: {
            readonly developers: "downloads/books/06-getting-started-and-tutorials/developers.md";
            readonly builders: "downloads/books/06-getting-started-and-tutorials/builders.md";
        };
        readonly pdf: {
            readonly developers: null;
            readonly builders: null;
        };
        readonly chapters: {
            readonly developers: "downloads/books/06-getting-started-and-tutorials/developers.chapters.json";
            readonly builders: "downloads/books/06-getting-started-and-tutorials/builders.chapters.json";
        };
    }];
    readonly useCases: readonly [{
        readonly id: "orient-docify";
        readonly title: "Orient on x12i-docify";
        readonly md: "downloads/use-cases/orient-docify.md";
        readonly path: readonly [{
            readonly bookId: "00-platform-overview";
            readonly audience: "developers";
            readonly chapters: readonly ["the-central-idea", "1-what-x12i-docify-is", "2-layers", "4-where-to-go-next"];
        }];
    }, {
        readonly id: "map-packages";
        readonly title: "Map the @x12i/docify-* packages";
        readonly md: "downloads/use-cases/map-packages.md";
        readonly path: readonly [{
            readonly bookId: "01-packages";
            readonly audience: "developers";
            readonly chapters: readonly ["1-package-table", "2-dependency-shape", "3-publish-and-install"];
        }];
    }, {
        readonly id: "wire-product-library";
        readonly title: "Wire a product docs library";
        readonly md: "downloads/use-cases/wire-product-library.md";
        readonly path: readonly [{
            readonly bookId: "02-authoring";
            readonly audience: "developers";
            readonly chapters: readonly ["1-recipe", "2-content-layout", "3-data-contracts", "4-build-pipeline"];
        }];
    }, {
        readonly id: "ship-human-site";
        readonly title: "Ship the human web app";
        readonly md: "downloads/use-cases/ship-human-site.md";
        readonly path: readonly [{
            readonly bookId: "03-for-humans";
            readonly audience: "developers";
            readonly chapters: readonly ["1-best-form-for-humans", "2-typical-flow", "3-what-the-bundle-emits"];
        }];
    }, {
        readonly id: "ship-agent-packs";
        readonly title: "Ship agent markdown and knowledge SDK";
        readonly md: "downloads/use-cases/ship-agent-packs.md";
        readonly path: readonly [{
            readonly bookId: "04-for-agents";
            readonly audience: "developers";
            readonly chapters: readonly ["1-best-form-for-agents", "2-discovery", "3-knowledge-sdk", "4-install-contract"];
        }];
    }, {
        readonly id: "keep-one-design";
        readonly title: "Keep one design system";
        readonly md: "downloads/use-cases/keep-one-design.md";
        readonly path: readonly [{
            readonly bookId: "05-design";
            readonly audience: "builders";
            readonly chapters: readonly ["1-principle", "2-identity", "3-surfaces", "4-do-not"];
        }];
    }];
    readonly indexes: {
        readonly indexMd: "INDEX.md";
        readonly searchJson: "SEARCH.json";
    };
    readonly concepts: readonly [{
        readonly id: "explicit-authoring";
        readonly title: "Explicit authoring";
        readonly md: "concepts/explicit-authoring.md";
    }, {
        readonly id: "open-markdown";
        readonly title: "Open Markdown baseline";
        readonly md: "concepts/open-markdown.md";
    }, {
        readonly id: "guide-vs-scenario";
        readonly title: "Guides vs scenarios vs journeys";
        readonly md: "concepts/guide-vs-scenario.md";
    }];
    readonly guides: readonly [{
        readonly id: "scaffold-concept";
        readonly title: "Scaffold a concept page";
        readonly md: "guides/scaffold-concept.md";
    }];
    readonly scenarios: readonly [{
        readonly id: "choose-content-type";
        readonly title: "Choose the right Docify content type";
        readonly md: "scenarios/choose-content-type.md";
    }];
    readonly decisions: readonly [];
    readonly glossary: readonly [{
        readonly id: "docify";
        readonly term: "Docify";
        readonly md: "glossary/docify.md";
    }, {
        readonly id: "search-json";
        readonly term: "SEARCH.json";
        readonly md: "glossary/search-json.md";
    }];
    readonly visuals: readonly [];
    readonly diagrams: readonly [{
        readonly id: "docify-dual-audience";
        readonly title: "One library, two consumption surfaces";
        readonly md: "diagrams/docify-dual-audience.md";
        readonly source: "diagrams/sources/docify-dual-audience.mmd";
    }];
    readonly relationships: readonly [{
        readonly id: "explicit-to-open-md";
        readonly type: "prerequisiteOf";
        readonly from: "explicit-authoring";
        readonly to: "open-markdown";
    }, {
        readonly id: "types-related";
        readonly type: "relatedTo";
        readonly from: "guide-vs-scenario";
        readonly to: "explicit-authoring";
    }];
    readonly tutorials: readonly [];
    readonly examples: readonly [];
    readonly sampleData: readonly [];
    readonly uiClients: readonly [];
    readonly apis: readonly [];
    readonly packs: readonly [{
        readonly id: "concept/explicit-authoring";
        readonly type: "concept";
        readonly path: "packs/concept/explicit-authoring";
    }, {
        readonly id: "concept/open-markdown";
        readonly type: "concept";
        readonly path: "packs/concept/open-markdown";
    }, {
        readonly id: "concept/guide-vs-scenario";
        readonly type: "concept";
        readonly path: "packs/concept/guide-vs-scenario";
    }, {
        readonly id: "guide/scaffold-concept";
        readonly type: "guide";
        readonly path: "packs/guide/scaffold-concept";
    }, {
        readonly id: "scenario/choose-content-type";
        readonly type: "scenario";
        readonly path: "packs/scenario/choose-content-type";
    }];
};
export declare const knowledge: {
    readonly concepts: readonly [{
        readonly summary: "Docify only builds knowledge that authors declare — it never discovers product truth from source.";
        readonly problem: "Auto-scanning repositories invents incomplete or wrong documentation.";
        readonly why: "Accessibility requires intentional explanations, relationships, and confirmation boundaries.";
        readonly mentalModel: "Authors understand; Docify packages and presents.";
        readonly audiences: readonly ["developers", "builders"];
        readonly whenItMatters: readonly ["Starting a docs library", "Asking an agent to document a product"];
        readonly whenNotToUse: readonly [];
        readonly prerequisites: readonly [];
        readonly related: readonly ["open-markdown", "knowledge-relationships"];
        readonly next: readonly ["open-markdown"];
        readonly exampleIds: readonly [];
        readonly commonMistakes: readonly [];
        readonly successCriteria: readonly [];
        readonly invariants: readonly [];
        readonly alternatives: readonly [];
        readonly tags: readonly ["authoring", "boundary"];
        readonly id: "explicit-authoring";
        readonly type: "concept";
        readonly title: "Explicit authoring";
        readonly visualIds: readonly [];
        readonly diagramIds: readonly [];
        readonly referenceIds: readonly [];
    }, {
        readonly summary: "Every knowledge item ships as readable Markdown plus indexes — the SDK is optional.";
        readonly problem: "Knowledge trapped in generated JS or HTML blocks offline and agent workflows.";
        readonly why: "Agents and humans must grep, read, and pack the same facts without executing code.";
        readonly mentalModel: "INDEX.md and SEARCH.json are the door; Markdown files are the rooms.";
        readonly audiences: readonly ["developers"];
        readonly whenItMatters: readonly [];
        readonly whenNotToUse: readonly [];
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly next: readonly ["guide-vs-scenario"];
        readonly exampleIds: readonly [];
        readonly commonMistakes: readonly [];
        readonly successCriteria: readonly [];
        readonly invariants: readonly [];
        readonly alternatives: readonly [];
        readonly tags: readonly ["agents", "packaging"];
        readonly id: "open-markdown";
        readonly type: "concept";
        readonly title: "Open Markdown baseline";
        readonly visualIds: readonly [];
        readonly diagramIds: readonly [];
        readonly referenceIds: readonly [];
    }, {
        readonly summary: "Guides are bounded procedures; scenarios branch on state; journeys compose an end-to-end outcome.";
        readonly problem: "Mixing learning, diagnosis, and production procedures confuses agents and operators.";
        readonly why: "Clear types keep invariants and confirmation boundaries enforceable.";
        readonly mentalModel: "Scenario chooses a guide; journey sequences several guides and decisions.";
        readonly audiences: readonly ["developers", "builders"];
        readonly whenItMatters: readonly [];
        readonly whenNotToUse: readonly [];
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly next: readonly [];
        readonly exampleIds: readonly [];
        readonly commonMistakes: readonly [];
        readonly successCriteria: readonly [];
        readonly invariants: readonly [];
        readonly alternatives: readonly [];
        readonly tags: readonly ["authoring"];
        readonly id: "guide-vs-scenario";
        readonly type: "concept";
        readonly title: "Guides vs scenarios vs journeys";
        readonly visualIds: readonly [];
        readonly diagramIds: readonly [];
        readonly referenceIds: readonly [];
    }];
    readonly guides: readonly [{
        readonly summary: "Create a validated concept with problem, why, and mental model.";
        readonly why: "Concepts without why become unusable glossary stubs.";
        readonly audiences: readonly ["developers", "builders"];
        readonly whenItMatters: readonly [];
        readonly whenNotToUse: readonly [];
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly next: readonly [];
        readonly exampleIds: readonly [];
        readonly commonMistakes: readonly [];
        readonly successCriteria: readonly [];
        readonly invariants: readonly ["Docify does not invent the concept from source code"];
        readonly alternatives: readonly [];
        readonly confirmationRequired: false;
        readonly tags: readonly ["authoring"];
        readonly id: "scaffold-concept";
        readonly type: "guide";
        readonly title: "Scaffold a concept page";
        readonly useWhen: readonly ["Documenting a product idea that needs explanation first"];
        readonly doNotUseWhen: readonly ["Writing a step-by-step production procedure (use a guide)"];
        readonly inputs: readonly [];
        readonly permissions: readonly [];
        readonly steps: readonly [{
            readonly id: "scaffold";
            readonly title: "Run docify scaffold concept <id>";
            readonly expectedResult: "Markdown file under concepts/";
            readonly optional: false;
        }, {
            readonly id: "fill";
            readonly title: "Fill summary, problem, why, mental model";
            readonly expectedResult: "Human-understanding fields present";
            readonly optional: false;
        }, {
            readonly id: "validate";
            readonly title: "Run docify validate";
            readonly expectedResult: "Validation passes";
            readonly optional: false;
        }];
        readonly verification: readonly ["Concept appears in INDEX.md after build"];
        readonly recovery: readonly [];
        readonly tutorialIds: readonly [];
        readonly referenceIds: readonly [];
        readonly scenarioIds: readonly [];
    }];
    readonly scenarios: readonly [{
        readonly summary: "Pick concept, guide, scenario, journey, tutorial, or reference from the reader goal.";
        readonly audiences: readonly ["developers", "builders"];
        readonly whenItMatters: readonly [];
        readonly whenNotToUse: readonly [];
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly next: readonly [];
        readonly exampleIds: readonly [];
        readonly commonMistakes: readonly [];
        readonly successCriteria: readonly [];
        readonly invariants: readonly ["Do not invent unsupported actions from a broad why statement"];
        readonly alternatives: readonly [];
        readonly tags: readonly [];
        readonly id: "choose-content-type";
        readonly type: "scenario";
        readonly title: "Choose the right Docify content type";
        readonly situation: "An agent is asked to document a product behavior and is unsure which file to create.";
        readonly preconditions: readonly ["Product material is explicitly supplied"];
        readonly signals: readonly ["Need a definition and why", "Need a bounded production procedure", "Need branching on observed state", "Need safe rehearsal with sample data"];
        readonly decisionQuestion: "Which Docify content type fits this goal?";
        readonly paths: readonly [{
            readonly id: "concept";
            readonly label: "Author a concept";
            readonly when: "The reader needs what it is and why it exists";
            readonly rationale: "Concepts carry mental models before procedures.";
            readonly guideIds: readonly ["scaffold-concept"];
        }, {
            readonly id: "guide";
            readonly label: "Author a guide";
            readonly when: "The reader needs a bounded task with verification";
            readonly rationale: "Guides are normative procedures with confirmation boundaries.";
            readonly guideIds: readonly ["scaffold-concept"];
        }, {
            readonly id: "tutorial";
            readonly label: "Author a tutorial";
            readonly when: "The goal is learning with sample data and reset";
            readonly rationale: "Tutorials teach; production guides remain usable without them.";
            readonly guideIds: readonly [];
        }];
        readonly verification: readonly ["Selected type matches the FR selection table"];
        readonly recovery: readonly [];
        readonly escalation: "If product truth is unclear, stop and ask the product owners — do not infer from source.";
    }];
    readonly decisions: readonly [];
    readonly glossary: readonly [{
        readonly id: "docify";
        readonly term: "Docify";
        readonly meaning: "x12i framework that turns explicitly authored product knowledge into a website and agent package.";
        readonly technicalName: "@x12i/docify";
        readonly aliases: readonly ["x12i-docify"];
        readonly relatedConceptIds: readonly ["explicit-authoring"];
        readonly firstPageId: "explicit-authoring";
    }, {
        readonly id: "search-json";
        readonly term: "SEARCH.json";
        readonly meaning: "Deterministic local search index over all addressable knowledge items.";
        readonly aliases: readonly ["search index"];
        readonly relatedConceptIds: readonly ["open-markdown"];
    }];
    readonly visuals: readonly [];
    readonly diagrams: readonly [{
        readonly id: "docify-dual-audience";
        readonly type: "flow";
        readonly title: "One library, two consumption surfaces";
        readonly summary: "Explicitly authored content becomes a human website and an agent knowledge package.";
        readonly why: "Humans and agents share one source model without forked facts.";
        readonly direction: "left-to-right";
        readonly nodes: readonly [{
            readonly id: "authors";
            readonly label: "Authors";
            readonly description: "Humans or agents write explicit knowledge";
            readonly conceptId: "explicit-authoring";
        }, {
            readonly id: "validate";
            readonly label: "Validate";
            readonly description: "Schemas, links, a11y metadata";
        }, {
            readonly id: "web";
            readonly label: "Website";
            readonly description: "Human consumption";
        }, {
            readonly id: "agent";
            readonly label: "Agent package";
            readonly description: "INDEX, SEARCH, Markdown, SDK";
            readonly conceptId: "open-markdown";
        }];
        readonly edges: readonly [{
            readonly from: "authors";
            readonly to: "validate";
            readonly label: "declare";
            readonly description: "Only declared inputs are processed";
        }, {
            readonly from: "validate";
            readonly to: "web";
            readonly label: "render";
        }, {
            readonly from: "validate";
            readonly to: "agent";
            readonly label: "pack";
        }];
        readonly howToRead: "Follow arrows from authored sources to human and agent outputs.";
        readonly keyTakeaways: readonly ["Authors own product truth", "Docify never scans the product repository", "Open Markdown is the agent baseline"];
        readonly textAlternative: "Authors write books, concepts, guides, diagrams, and data files. Docify validates and builds a website for humans and Markdown indexes, packs, and an SDK for agents.";
        readonly mermaid: "flowchart LR\n  authors[Authors] --> validate[Validate]\n  validate --> web[Website]\n  validate --> agent[Agent package]\n";
        readonly audiences: readonly ["developers", "builders"];
        readonly related: readonly ["explicit-authoring", "open-markdown"];
        readonly tags: readonly ["platform"];
    }];
    readonly relationships: readonly [{
        readonly id: "explicit-to-open-md";
        readonly type: "prerequisiteOf";
        readonly from: "explicit-authoring";
        readonly to: "open-markdown";
        readonly label: "enables";
        readonly description: "Explicit authorship feeds open Markdown packaging";
    }, {
        readonly id: "types-related";
        readonly type: "relatedTo";
        readonly from: "guide-vs-scenario";
        readonly to: "explicit-authoring";
        readonly description: "Type selection is part of the authoring method";
    }];
    readonly tutorials: readonly [];
    readonly examples: readonly [];
    readonly sampleData: readonly [];
    readonly uiClients: readonly [];
    readonly apis: readonly [];
};
export declare const search: {
    readonly version: 1;
    readonly product: "docify";
    readonly generatedAt: "2026-07-26T10:35:46.856Z";
    readonly records: readonly [{
        readonly id: "explicit-authoring";
        readonly type: "concept";
        readonly title: "Explicit authoring";
        readonly summary: "Docify only builds knowledge that authors declare — it never discovers product truth from source.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["authoring", "boundary"];
        readonly goals: readonly [];
        readonly path: "concepts/explicit-authoring.md";
        readonly webPath: "/concepts/explicit-authoring";
        readonly prerequisites: readonly [];
        readonly related: readonly ["open-markdown", "knowledge-relationships"];
        readonly packIds: readonly ["concept/explicit-authoring"];
    }, {
        readonly id: "open-markdown";
        readonly type: "concept";
        readonly title: "Open Markdown baseline";
        readonly summary: "Every knowledge item ships as readable Markdown plus indexes — the SDK is optional.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["agents", "packaging"];
        readonly goals: readonly [];
        readonly path: "concepts/open-markdown.md";
        readonly webPath: "/concepts/open-markdown";
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly packIds: readonly ["concept/open-markdown"];
    }, {
        readonly id: "guide-vs-scenario";
        readonly type: "concept";
        readonly title: "Guides vs scenarios vs journeys";
        readonly summary: "Guides are bounded procedures; scenarios branch on state; journeys compose an end-to-end outcome.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["authoring"];
        readonly goals: readonly [];
        readonly path: "concepts/guide-vs-scenario.md";
        readonly webPath: "/concepts/guide-vs-scenario";
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly packIds: readonly ["concept/guide-vs-scenario"];
    }, {
        readonly id: "scaffold-concept";
        readonly type: "guide";
        readonly title: "Scaffold a concept page";
        readonly summary: "Create a validated concept with problem, why, and mental model.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["authoring"];
        readonly goals: readonly [];
        readonly path: "guides/scaffold-concept.md";
        readonly webPath: "/guides/scaffold-concept";
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly packIds: readonly ["guide/scaffold-concept"];
    }, {
        readonly id: "choose-content-type";
        readonly type: "scenario";
        readonly title: "Choose the right Docify content type";
        readonly summary: "Pick concept, guide, scenario, journey, tutorial, or reference from the reader goal.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly [];
        readonly goals: readonly ["Which Docify content type fits this goal?"];
        readonly path: "scenarios/choose-content-type.md";
        readonly webPath: "/scenarios/choose-content-type";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly ["scenario/choose-content-type"];
    }, {
        readonly id: "docify";
        readonly type: "glossary";
        readonly title: "Docify";
        readonly summary: "x12i framework that turns explicitly authored product knowledge into a website and agent package.";
        readonly aliases: readonly ["x12i-docify"];
        readonly audiences: readonly [];
        readonly tags: readonly [];
        readonly goals: readonly [];
        readonly path: "glossary/docify.md";
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring"];
        readonly packIds: readonly [];
    }, {
        readonly id: "search-json";
        readonly type: "glossary";
        readonly title: "SEARCH.json";
        readonly summary: "Deterministic local search index over all addressable knowledge items.";
        readonly aliases: readonly ["search index"];
        readonly audiences: readonly [];
        readonly tags: readonly [];
        readonly goals: readonly [];
        readonly path: "glossary/search-json.md";
        readonly prerequisites: readonly [];
        readonly related: readonly ["open-markdown"];
        readonly packIds: readonly [];
    }, {
        readonly id: "docify-dual-audience";
        readonly type: "diagram";
        readonly title: "One library, two consumption surfaces";
        readonly summary: "Explicitly authored content becomes a human website and an agent knowledge package.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["platform"];
        readonly goals: readonly [];
        readonly path: "diagrams/docify-dual-audience.md";
        readonly webPath: "/diagrams/docify-dual-audience";
        readonly prerequisites: readonly [];
        readonly related: readonly ["explicit-authoring", "open-markdown"];
        readonly packIds: readonly [];
    }, {
        readonly id: "orient-docify";
        readonly type: "use-case";
        readonly title: "Orient on x12i-docify";
        readonly summary: "Understand the dual-audience platform and where product libraries fit.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["platform", "start-here"];
        readonly goals: readonly ["Understand the dual-audience platform and where product libraries fit."];
        readonly path: "use-cases/orient-docify.md";
        readonly webPath: "/use-cases#orient-docify";
        readonly prerequisites: readonly [];
        readonly related: readonly ["00-platform-overview"];
        readonly packIds: readonly ["use-case/orient-docify"];
    }, {
        readonly id: "map-packages";
        readonly type: "use-case";
        readonly title: "Map the @x12i/docify-* packages";
        readonly summary: "Know which package owns schemas, theme, render, export, SDK, web, and screenshots.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["packages", "npm"];
        readonly goals: readonly ["Know which package owns schemas, theme, render, export, SDK, web, and screenshots."];
        readonly path: "use-cases/map-packages.md";
        readonly webPath: "/use-cases#map-packages";
        readonly prerequisites: readonly [];
        readonly related: readonly ["01-packages"];
        readonly packIds: readonly ["use-case/map-packages"];
    }, {
        readonly id: "wire-product-library";
        readonly type: "use-case";
        readonly title: "Wire a product docs library";
        readonly summary: "Add books, data/*.json, site-pages, and build scripts in another monorepo without forking theme or web.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["authoring", "getting-started"];
        readonly goals: readonly ["Add books, data/*.json, site-pages, and build scripts in another monorepo without forking theme or web."];
        readonly path: "use-cases/wire-product-library.md";
        readonly webPath: "/use-cases#wire-product-library";
        readonly prerequisites: readonly [];
        readonly related: readonly ["02-authoring", "05-design"];
        readonly packIds: readonly ["use-case/wire-product-library"];
    }, {
        readonly id: "ship-human-site";
        readonly type: "use-case";
        readonly title: "Ship the human web app";
        readonly summary: "Build and serve dist/web with roles, use cases, catalog, and chapter reader.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["humans", "web"];
        readonly goals: readonly ["Build and serve dist/web with roles, use cases, catalog, and chapter reader."];
        readonly path: "use-cases/ship-human-site.md";
        readonly webPath: "/use-cases#ship-human-site";
        readonly prerequisites: readonly [];
        readonly related: readonly ["03-for-humans"];
        readonly packIds: readonly ["use-case/ship-human-site"];
    }, {
        readonly id: "ship-agent-packs";
        readonly type: "use-case";
        readonly title: "Ship agent markdown and knowledge SDK";
        readonly summary: "Export MD packs, agent-manifest.json, and a product @…-docs package for npm i -D.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["agents", "sdk"];
        readonly goals: readonly ["Export MD packs, agent-manifest.json, and a product @…-docs package for npm i -D."];
        readonly path: "use-cases/ship-agent-packs.md";
        readonly webPath: "/use-cases#ship-agent-packs";
        readonly prerequisites: readonly [];
        readonly related: readonly ["04-for-agents"];
        readonly packIds: readonly ["use-case/ship-agent-packs"];
    }, {
        readonly id: "keep-one-design";
        readonly type: "use-case";
        readonly title: "Keep one design system";
        readonly summary: "Change product naming and content only — never fork theme or invent a competing palette.";
        readonly aliases: readonly [];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["design", "theme"];
        readonly goals: readonly ["Change product naming and content only — never fork theme or invent a competing palette."];
        readonly path: "use-cases/keep-one-design.md";
        readonly webPath: "/use-cases#keep-one-design";
        readonly prerequisites: readonly [];
        readonly related: readonly ["05-design"];
        readonly packIds: readonly ["use-case/keep-one-design"];
    }, {
        readonly id: "00-platform-overview";
        readonly type: "book";
        readonly title: "Platform Overview";
        readonly summary: "What x12i-docify is, who it serves, and how product libraries plug in without forking UI.";
        readonly aliases: readonly ["CASE FILE · DOC-00"];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["platform", "start-here", "overview"];
        readonly goals: readonly [];
        readonly path: "books/00-platform-overview/";
        readonly webPath: "/books/00-platform-overview";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }, {
        readonly id: "01-packages";
        readonly type: "book";
        readonly title: "Packages";
        readonly summary: "Core, theme, render, export, SDK, web, and screenshots — what each package owns.";
        readonly aliases: readonly ["CASE FILE · DOC-01"];
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["packages", "npm", "platform"];
        readonly goals: readonly [];
        readonly path: "books/01-packages/";
        readonly webPath: "/books/01-packages";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }, {
        readonly id: "02-authoring";
        readonly type: "book";
        readonly title: "Authoring a Library";
        readonly summary: "Recipe to ship a product docs library: BOOK.md layout, data/*.json, site-pages, and the build pipeline.";
        readonly aliases: readonly ["CASE FILE · DOC-02"];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["authoring", "content", "getting-started"];
        readonly goals: readonly [];
        readonly path: "books/02-authoring/";
        readonly webPath: "/books/02-authoring";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }, {
        readonly id: "03-for-humans";
        readonly type: "book";
        readonly title: "For Humans";
        readonly summary: "How people use @x12i/docify-web — roles, use cases, catalog, chapter reader, downloads.";
        readonly aliases: readonly ["CASE FILE · DOC-03"];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["humans", "web", "reader"];
        readonly goals: readonly [];
        readonly path: "books/03-for-humans/";
        readonly webPath: "/books/03-for-humans";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }, {
        readonly id: "04-for-agents";
        readonly type: "book";
        readonly title: "For Agents";
        readonly summary: "MD packs, chapter indexes, agent-manifest.json, and createEbooksSdk — install knowledge as a devDependency.";
        readonly aliases: readonly ["CASE FILE · DOC-04"];
        readonly audiences: readonly ["developers"];
        readonly tags: readonly ["agents", "sdk", "markdown"];
        readonly goals: readonly [];
        readonly path: "books/04-for-agents/";
        readonly webPath: "/books/04-for-agents";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }, {
        readonly id: "05-design";
        readonly type: "book";
        readonly title: "Design System";
        readonly summary: "Shared theme tokens and surfaces — products change naming and content only.";
        readonly aliases: readonly ["CASE FILE · DOC-05"];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["design", "theme", "brand"];
        readonly goals: readonly [];
        readonly path: "books/05-design/";
        readonly webPath: "/books/05-design";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }, {
        readonly id: "06-getting-started-and-tutorials";
        readonly type: "book";
        readonly title: "Getting Started & Tutorials";
        readonly summary: "Start here — why agents install @x12i/docify as a devDependency, the authoring order, and hands-on tutorials.";
        readonly aliases: readonly ["CASE FILE · DOC-06"];
        readonly audiences: readonly ["developers", "builders"];
        readonly tags: readonly ["getting-started", "tutorials", "install", "start-here"];
        readonly goals: readonly [];
        readonly path: "books/06-getting-started-and-tutorials/";
        readonly webPath: "/books/06-getting-started-and-tutorials";
        readonly prerequisites: readonly [];
        readonly related: readonly [];
        readonly packIds: readonly [];
    }];
};
export declare const files: Record<string, string>;
//# sourceMappingURL=bundle.d.ts.map