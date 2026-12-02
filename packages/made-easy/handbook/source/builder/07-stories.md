# Stories {#stories}

Each story is the one you reach by following a link from the map or from the text. These are told in plain words; the rest are written from the facts of the setup.

## Option: Hand over to run {#option-handover}

Choosing this means the release build runs on its own for every change from now on. There is no second look after this point, so your acceptance is the last thing worth reading: it must cover exactly what will run ([[check:check-ready]] is what shows the build is ready). Choose it when the dry run is clean and you have opened the lockfile yourself.

## Option: Hold and fix the dry run {#option-hold}

Nothing runs on its own while the dry run is fixed and run again. It costs time and nothing else, because nothing has reached a guide yet. The reason it did not pass is the work list ([[failure:pin-not-ready]]). When it is fixed, the dry run starts again from the first step.

## Option: Hand over to run {#option-accept}

You accept the go-live. The release build starts running for every change, so any mistake that remains reaches every guide. You choose it on the strength of [[check:check-ready]] and of a dry run that really used the pin, like [[result:result-ready]]. If what you are looking at resembles [[result:result-not-ready]], choose [[option:rerun|running it again]] instead.

## Option: Rerun the dry run on a clean install {#option-rerun}

You ask for another dry run on a clean install of the pin. It costs one more run, and nothing is handed over until the lockfile confirms the approved release. Choose it when the evidence looks like [[result:result-not-ready]]: the lines are right, but another copy printed them.

## Option: Authorize a newer Made Easy release {#option-authorize}

You approve a newer release of Made Easy. That starts a new approval: you confirm the new version and integrity, the AI agent guides are pinned and checked again for that release, and the go-live has to be accepted again. Choose it when the pin no longer matches what you want to be running ([[check:check-ready]]).

## Failure: Pin not ready {#failure-pin-not-ready}

The pinned release did not install, or a different copy answered in its place, so the dry run says nothing about the release you approved. Nothing is wrong with the guides; what failed is the proof. The Setup AI agent stops, shows the installed and the approved version and integrity side by side, and asks [[party:dependency-owner|you]] whether the approval has changed. [[check:check-ready]] is where it is caught.

## Failure: Wrong output {#failure-wrong-output}

The pin is right, but the scaffold check did not print its five expected lines. The right copy is installed and still does not do here what it should, and that is a separate fact from the proof of the copy. The Setup AI agent reports the actual lines next to the expected ones and waits: it never edits the expected lines to make them agree. [[party:dependency-owner|You]] decide how to go on, with [[check:check-ready]] in front of you.

## Failure: Stale acceptance {#failure-stale-acceptance}

You accepted the go-live, and afterwards the go-live, the runtime brief, the Runtime AI agent's guide or one of its abilities changed. What will run is no longer what you accepted, so the acceptance no longer holds and a release build refuses to go on. Read what changed, then accept again or send it back. It is found at [[stage:accept|the acceptance step]].

## Risk: Ready without proof {#risk-vacuous-ready}

The risk is quiet: the Setup AI agent reports the build ready after a run that never saw the pinned copy, and nobody learns the proof was empty. It is closed by making the AI agent read the installed version and integrity back from the lockfile and compare them with the approval ([[check:check-ready]]). Its own word is not the proof; the lockfile is.

## Mechanism: A pinned release with its integrity {#mechanism-pin-and-integrity}

The approved release is named by its exact version and its registry integrity, never by a range or by "latest". The AI agent installs into an empty directory and reads both back from the lockfile. A copy that only has the right name cannot pass, so what the dry run shows is about the release you approved.

## Mechanism: Acceptance of the go-live {#mechanism-go-live-acceptance}

When you accept, a digest of what will run is recorded with your name and the time: the go-live, the runtime brief, the Runtime AI agent's guide and its abilities. If any of them changes afterwards, the digest no longer matches and the acceptance is stale until you accept again. Only a builder can accept; nobody else can widen what the Runtime AI agent may do.

## Mechanism: Setup and runtime apart {#mechanism-setup-and-runtime-apart}

Setup and runtime are written, checked and built as separate books, one for each reader. The Runtime AI agent's books hold only what it needs while it runs, and nothing of yours leaks into them. What you decided here reaches the runtime only through the go-live you accept.
