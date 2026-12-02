# Recovery {#recovery}

## The wrong copy ran {#wrong-copy}

The installed Made Easy version or integrity differs from the pin, so the checks did not run on the approved release.

1. Stop and report the installed and approved versions and integrity strings side by side.
2. Do not build a release. Report the outcome as not proven for the approved release.
3. Delete the directory, create an empty one, reinstall the exact pin and start again. The Dependency Owner decides whether the approval record has changed.

## Release validation reports errors {#blocking-diagnostics}

Release validation found problems. Each diagnostic has a stable code, the file and line, and often a block ID and a hint.

1. Report every error with its file and line. The list is the work, not a failure of the tool.
2. Do not edit the guide to make the errors disappear. Nobody is there to ask: the report is how the Documentation Owner learns what to fix.
3. After fixes, run `made-easy pin` if the AI agent guide changed, then validate again.

The codes you will meet most often:

| Code | Meaning | What to do |
| --- | --- | --- |
| `PLACEHOLDER_PRESENT` | A `[[TODO: ...]]` or other placeholder is still in the text. | Replace it with the real content, or report it as a gap. |
| `PIN_STALE` | The brief pins an AI agent guide entry that changed afterwards. | Review the change, then run `made-easy pin` and validate again. |
| `EXAMPLE_UNVERIFIED` | A runnable example has no recorded verification. | Run `made-easy verify --allow-exec`, then validate again. |
| `SECRET_DETECTED` | Something that looks like a credential is in a bundle file. | Remove it and rotate the credential. The report never repeats the secret. |
| `PARTY_MISSING` | The brief does not name at least one human and one AI agent. | Add the missing party to `brief.yaml`; do not invent a person. |
| `REVIEW_MISSING` | AI-drafted content has no human review. | Ask the named human to read it, then record it with `made-easy review --by <party>`. |

## A draft build was mistaken for a release {#draft-mistaken-for-release}

The files exist but the manifest says draft, private or incomplete.

1. Report the mode, visibility and completeness from `manifest.json`.
2. Do not report a release. Report the outcome as invalid for publication.
3. Build again into a new directory with `--mode release --audience public`, then read the manifest again.

## A build or release was refused {#refused}

The service refuses on purpose rather than publishing something unchecked.

1. `REVISION_MISMATCH` means someone else saved first. Reload the guide, merge, and save with the new `expectedRevision`. Nothing was changed.
2. `APPROVAL_REQUIRED` means no reviewer has approved this exact revision. Ask for an approval of the revision you built; an earlier approval does not count.
3. `RELEASE_NOT_READY` means the build was a draft, private, partial or of a different revision. Run a new release-mode build of this revision for a public audience.
4. `IDEMPOTENCY_CONFLICT` means the same `Idempotency-Key` was used for a different request. Use a new key for a new request.
