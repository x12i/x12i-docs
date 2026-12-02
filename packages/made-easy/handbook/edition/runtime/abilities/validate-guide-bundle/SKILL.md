---
name: validate-guide-bundle
description: Validate a guide bundle in release mode for a public audience and collect every located diagnostic. Use after the approved release is installed and before anything is built.
metadata:
  version: 1.0.0
  effect: read
  touches:
    - The guide bundle
  needs: [bundle]
  stops:
    - Release validation reports errors
---

# Validate the guide bundle

## Use when

The approved release is installed in the working directory and its version and integrity match the pin. Validate before you build: a build of a guide that does not validate is not a release.

## You need

- `bundle`: the path to the guide folder, or its ZIP, that the run was started for.

## Do

1. In the directory the install step used, run `npx made-easy validate <bundle> --mode release --audience public --json`.
2. Read the result: whether it is `ok`, the revision it reports, and every diagnostic with its code, file and line.
3. If it reports errors, write each one down exactly as reported. Do not open the guide to change it.
4. If it reports no errors, write down the revision and go on.

## You are done when

You have the release validation result in hand: either `ok` with its revision, or the complete list of errors.

## If it goes wrong

- If the command cannot run (the bundle is not there, the tool is not found), report that as a gap. Do not use another copy of the tool and do not validate in draft mode instead.
- If it reports errors, they are the work list, not a failure of the tool: report them and stop.

## Stop and ask when

Release validation reports errors. Report every one with its file and line, and stop. Do not edit the guide to make the errors disappear, and do not build.
