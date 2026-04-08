import type { ReactNode, ReactElement, CSSProperties, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface SpoilerProps {
  /** Content to hide. Optional when `src` or `encoded` is set. */
  children?: ReactNode;
  label?: string;
  blurAmount?: number;
  revealOnClick?: boolean;
  animationDuration?: number;
  className?: string;
  /**
   * URL to fetch content from on reveal. When set, `children` is optional
   * and is shown blurred as a placeholder until the fetch completes.
   */
  src?: string;
  /** Options passed directly to `fetch()`. Default: `{}` */
  fetchOptions?: RequestInit;
  /**
   * How to inject fetched content.
   * - `'text'` (default): rendered as a text node — safe against XSS
   * - `'html'`: rendered via `dangerouslySetInnerHTML` — XSS opt-in
   */
  responseType?: 'text' | 'html';
  /**
   * When `true`, `children` must be a Base64-encoded string. It is decoded
   * only when the user reveals — the plaintext is never rendered beforehand.
   *
   * Note: Base64 is obscurity, not encryption. A determined user can still
   * decode it from page source. Use `src` for true server-gated hiding.
   */
  encoded?: boolean;
  /**
   * Override the pill icon shown before the label.
   * - `string` — replaces the default 👁 with the given character/emoji
   * - `false` or `null` — hides the icon entirely
   * - `undefined` (default) — uses the CSS `--spoiler-icon` variable (👁)
   */
  icon?: string | false | null;
  /** Hide the pill label button. The overlay and shimmer still show; click still reveals. Default: `true` */
  showPill?: boolean;
  /** Text shown on the pill while a fetch is in progress. Default: `'Loading…'` */
  loadingLabel?: string;
  /** Text shown on the pill when a fetch or decode fails. Default: `'Failed — retry?'` */
  errorLabel?: string;
  /**
   * Render prop for full pill customisation. Receives `{ state, label }` and returns a ReactNode.
   * Rendered inside the existing `.spoiler-ui__pill` span, so CSS styling still applies.
   */
  renderPill?: (ctx: { state: 'idle' | 'loading' | 'error'; label: string }) => import('react').ReactNode;
  /**
   * Callback fired after a successful reveal.
   * - Fetch mode: receives the fetched content string.
   * - Encoded mode: receives the decoded content string.
   * - Plain mode: called with no arguments.
   */
  onReveal?: (content?: string) => void;
  /** Callback fired when a fetch or decode fails. Receives the Error object. */
  onError?: (err: Error) => void;
  /**
   * Extra inline styles merged onto the root element. Useful for overriding
   * CSS custom properties (e.g. `--spoiler-pill-bg`, `--spoiler-bg`).
   */
  style?: CSSProperties & { [key: `--${string}`]: string };
}

export const Spoiler: ForwardRefExoticComponent<SpoilerProps & RefAttributes<HTMLSpanElement>>;
export default Spoiler;
