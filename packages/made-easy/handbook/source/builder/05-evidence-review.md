# Reviewing the evidence {#evidence-review}

Two outcomes of the dry run follow. In the first, the approved release installed into an empty directory and the scaffold check printed what it should. In the second, the scaffold check printed the same lines, yet a different copy of Made Easy produced them. Both are judged against the same acceptance check, and only the first is ready to hand over.

The second outcome is the one to study. Its output is right, so a reader who only compares the printed lines would accept it. The lockfile tells the truth: the clean directory has no entry for the pin, and the module that loaded came from a global install. That is why the readiness check reads the version and the integrity back, and why you can check it yourself instead of trusting the AI agent's word: open the lockfile and read two fields.

Treat a partial result with the same suspicion. A dry run that printed the lines but could not read the integrity back has not shown that the approved release ran.

```made-easy
id: comparison-main
type: evidence-comparison
props:
  usable: result-ready
  flawed: result-not-ready
  decisiveChecks:
    - check-ready
  partialWhen: The scaffold check printed what it should but the installed integrity could not be read.
  invalidWhen: The installed version or integrity differs from the approved pin.
  recovery: Reinstall the exact pin into an empty directory and run the dry run again.
```

```made-easy
id: checklist-main
type: review-checklist
props:
  title: Before you accept the result
```
