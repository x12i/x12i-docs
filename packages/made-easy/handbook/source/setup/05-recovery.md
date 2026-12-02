# Recovery {#recovery}

## The pin is not ready {#pin-not-ready}

The pinned release does not install, or a different copy answers in its place, so the dry run cannot prove the build.

1. Stop and report the installed and approved versions and integrity strings side by side.
2. Do not report the build ready. Report the outcome as not ready for the approved release.
3. Delete the directory, create an empty one, reinstall the exact pin and run the dry run again, or ask the Dependency Owner whether the approval changed.

## The scaffold check printed something else {#wrong-output}

The pin is right, but the scaffold check does not print its five expected lines.

1. Report the actual lines next to the expected ones. Do not edit the expected lines to make them agree, and do not edit the program.
2. Do not report the build ready. Wait for the Dependency Owner to decide how to go on.

## The acceptance is stale {#stale-acceptance}

Something the acceptance covers changed after the Dependency Owner gave it: the go-live, the runtime brief, the Runtime AI agent's guide or one of its abilities.

1. Report what changed, so the Dependency Owner can read it.
2. Do not record the acceptance yourself, and do not change what the Runtime AI agent may do. Only the builder accepts.
3. Wait for the Dependency Owner to accept again or send the change back.
