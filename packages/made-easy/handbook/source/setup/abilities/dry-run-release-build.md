---
name: dry-run-release-build
description: Install the approved Made Easy release into an empty directory, run the scaffold check once and read the installed version and integrity back from the lockfile, to prove the release build before it is handed over. Use as the one step of setup that is yours.
metadata:
  version: 1.0.0
  effect: local-write
  touches:
    - A new temporary directory
    - The public npm registry, read only
  needs: [version, integrity]
  stops:
    - The installed version or integrity differs from the approved one
  fixtures:
    - setup/fixtures/scaffold-check/example.mjs
---

# Dry run the release build

## Use when

The Dependency Owner has confirmed the approved release and its integrity, and the release build has not yet been proven on that exact copy. Run it before the go-live is accepted: a build that was never run can look right and still use the wrong copy.

## You need

- `version`: the exact approved version. Never a range, a tag or "latest".
- `integrity`: the registry integrity string approved for that version, such as `sha512-...`.

## Do

1. Create a new, empty directory and work only in it. Make sure no global or hoisted copy of the package can be seen from it.
2. Run `npm init -y`, then `npm install --no-audit --no-fund --ignore-scripts @x12i/made-easy@<version>`.
3. Read the installed version and integrity back from `package-lock.json` and write them down next to the approved ones.
4. Copy `example.mjs` from the fixtures that come with this ability into the directory and run `node example.mjs`. Write down the five lines it prints.

## You are done when

You have the installed version and integrity written down next to the approved ones, and the five lines the scaffold check printed next to the expected ones, whether or not they agree.

## If it goes wrong

- If the installed version or integrity is not the approved one, report both side by side and stop. Do not install another version.
- If the scaffold check prints something else, or fails, report the actual lines next to the expected ones. Do not edit the expected lines and do not edit the program.

## Stop and ask when

The installed version or integrity differs from the approved one. Show both values and ask the Dependency Owner whether the approval has changed.
