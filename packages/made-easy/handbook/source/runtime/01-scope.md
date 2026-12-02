# Scope and profile {#scope}

Facts you must honour for this sdk job. The version and integrity are the published release; do not use a range or a copy from a working tree.

```made-easy
id: profile-main
type: reference-profile
props:
  profile: sdk
  fields:
    distribution: npm
    package: "@x12i/made-easy"
    requested: 0.2.0
    version: 0.2.0
    integrity: "sha512-II7uBxQpQs++RGXmOtfw5w8ICnlc+15kkQGaIryx3qCCLGK25t4j0IruSm/r/Hdp+EVx97abqnHE9hPRVuMFOA=="
    registry: https://registry.npmjs.org/
    runtime: Node.js 22 or later
    interface: createGuide, validateGuide, previewGuide, journeyGuide and buildGuide from the package root, or the made-easy CLI
    testEnvironment: An empty temporary directory with no global or hoisted copy of the package
```
