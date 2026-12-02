# @x12i/streamixview

Configurable React view for Streamix activities, messages, and email. Node.js 22 or later for tooling. React 18+ is required.

Install with `npm install @x12i/streamixview react react-dom`.

## Quickstart

```js
import { displayTitle, previewText } from '@x12i/streamixview';

console.log(displayTitle('Hello', 'Body'), previewText('Body text'));
```

Import displayTitle and previewText from @x12i/streamixview and format a disposable activity title and preview without mounting React.

displayTitle returns Hello and previewText returns a non-empty string for the fixture body.

## Recovery

If the import fails, install @x12i/streamixview and its React peers, then retry the formatter-only check.

[Human guide](job.md) · [AI agent guide](agent-guide.md) · [Source](job.yaml) · [Machine-readable brief](brief.json)
