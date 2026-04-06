# spoiler-ui

A lightweight, zero-dependency spoiler / content-reveal UI element — like the one in **Threads**, **Discord**, and **Telegram**.

Blurs hidden text behind a pill overlay. Click (or press Enter/Space) to reveal.

---

## Install

```bash
npm install spoiler-ui
```

---

## Usage

### 1 — Vanilla JS

```js
import { createSpoiler, initSpoilers } from 'spoiler-ui';
import 'spoiler-ui/style';

// Programmatic
const spoiler = createSpoiler('Jon Snow dies at the end.', { label: 'Spoiler' });
document.body.appendChild(spoiler);

// Auto-init from HTML attributes
// <span data-spoiler="Spoiler">Snape kills Dumbledore.</span>
initSpoilers();
```

### 2 — React

```jsx
import { Spoiler } from 'spoiler-ui/react';
import 'spoiler-ui/style';

export default function Post() {
  return (
    <p>
      The killer was{' '}
      <Spoiler label="Spoiler">the butler all along</Spoiler>.
    </p>
  );
}
```

---

## API

### `createSpoiler(content, options?)`

| Param | Type | Description |
|-------|------|-------------|
| `content` | `string \| HTMLElement` | Content to hide |
| `options.label` | `string` | Overlay pill text. Default: `"Spoiler"` |
| `options.blurAmount` | `number` | Blur in px while hidden. Default: `6` |
| `options.revealOnClick` | `boolean` | Click anywhere to reveal. Default: `true` |
| `options.animationDuration` | `number` | Transition in ms. Default: `300` |
| `options.className` | `string` | Extra class on root element |

### `initSpoilers(scope?)`

Scans `scope` (default: `document`) for `[data-spoiler]` elements and initialises them.

**HTML attributes:**

| Attribute | Effect |
|-----------|--------|
| `data-spoiler` | Enables the component; value becomes the label |
| `data-spoiler-blur` | Override blur amount |

### `<Spoiler>` (React)

Accepts the same options as props, plus `children`.

---

## Customisation via CSS variables

Override on the `.spoiler-ui` element or any parent:

```css
.spoiler-ui {
  --spoiler-blur: 8px;
  --spoiler-duration: 400ms;
  --spoiler-bg: rgba(0, 0, 0, 0.2);
  --spoiler-pill-bg: #1a1a2e;
  --spoiler-pill-color: #e0e0ff;
  --spoiler-radius: 6px;
}
```

---

## Accessibility

- Overlay has `role="button"` and `tabindex="0"`.
- Keyboard: `Enter` or `Space` to reveal.
- `aria-label` reads *"Reveal Spoiler"* (customisable via `label`).
- After reveal, overlay is removed from tab order.

---

## License

MIT
