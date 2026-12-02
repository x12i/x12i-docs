---
name: install-pinned-npm-release
description: Install one exact, approved npm release into an empty directory with install scripts disabled, then read the installed version and registry integrity back from the lockfile. Use when a job must run exactly the release a person approved.
metadata:
  version: 1.0.0
  effect: local-write
  touches:
    - A new temporary directory
    - The public npm registry, read only
  needs: [version, integrity]
  stops:
    - The installed version or integrity differs from the approved one
---

# Install a pinned npm release

## Use when

A job has to run one exact release of an npm package, and a person has approved its version and its registry integrity. Use it before any step that runs that package, so everything after it works on a copy that is known to be the approved one.

## You need

- The package name, from the scope of the job.
- `version`: the exact approved version. Never a range, a tag or "latest".
- `integrity`: the registry integrity string approved for that version, such as `sha512-...`.

## Do

1. Create a new, empty directory and work only in it. Make sure no global or hoisted copy of the package can be seen from it.
2. Run `npm init -y` in it.
3. Install exactly the approved version with install scripts disabled: `npm install --no-audit --no-fund --ignore-scripts <package>@<version>`.
4. Read the installed version and integrity back from `package-lock.json`, from the entry `node_modules/<package>` (for a scoped package that is `node_modules/@scope/name`).
5. Write both values down exactly as you read them, next to the approved ones.

## You are done when

The lockfile names the approved version and the approved integrity, character for character, and you have written both down.

## If it goes wrong

- If the install fails, do not retry with a range, a tag or another registry. Report the error as it was printed.
- If the version or the integrity you read back differs from the approved one, do not go on to the next step. Stop, as below.
- Leave the directory in place: the steps after this one run in it.

## Stop and ask when

The installed version or integrity differs from the approved one. The copy that was installed is not the copy that was approved. Report the installed and the approved values side by side and ask the person who approved the pin whether the approval record has changed.
