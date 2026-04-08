export interface SpoilerOptions {
  /** Label shown on the reveal pill. Default: `'Spoiler'` */
  label?: string;
  /** Blur amount in px while hidden. Default: `6` */
  blurAmount?: number;
  /** Click anywhere on the element to reveal. Default: `true` */
  revealOnClick?: boolean;
  /** CSS transition duration in ms. Default: `300` */
  animationDuration?: number;
  /** Extra CSS class added to the root element. Default: `''` */
  className?: string;
  /**
   * URL to fetch content from on reveal. When set, the `content` parameter
   * is optional (used as a blurred placeholder until the fetch completes).
   */
  src?: string;
  /** Options passed directly to `fetch()`. Default: `{}` */
  fetchOptions?: RequestInit;
  /**
   * How to inject fetched or decoded content into the DOM.
   * - `'text'` (default): sets `textContent` — safe against XSS
   * - `'html'`: sets `innerHTML` — XSS opt-in, caller's responsibility
   */
  responseType?: 'text' | 'html';
  /**
   * When `true`, the `content` string is treated as Base64-encoded text.
   * It is stored in a data attribute and decoded only when the user reveals —
   * plaintext never appears in the DOM beforehand.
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
   * Callback fired after a successful reveal.
   * - Fetch mode: receives the fetched content string.
   * - Encoded mode: receives the decoded content string.
   * - Plain mode: receives the element's text content.
   */
  onReveal?: (content: string) => void;
  /** Callback fired when a fetch or decode fails. Receives the Error object. */
  onError?: (err: Error) => void;
}

/**
 * Creates a spoiler element wrapping the given content.
 * Pass `null` or omit `content` when using the `src` option.
 */
export function createSpoiler(
  content: string | Element | null | undefined,
  options?: SpoilerOptions
): HTMLElement;

/**
 * Scans the DOM for `[data-spoiler]` elements and converts them
 * into interactive spoiler components.
 *
 * Supported data attributes:
 * - `data-spoiler`                  — label text (required to activate)
 * - `data-spoiler-blur`             — blur amount in px
 * - `data-spoiler-duration`         — animation duration in ms
 * - `data-spoiler-src`              — URL to fetch content from on reveal
 * - `data-spoiler-response-type`    — `'text'` (default) or `'html'`
 * - `data-spoiler-encoded`          — Base64-encoded content string (decoded on reveal)
 * - `data-spoiler-reveal-on-click`  — set to `'false'` to restrict reveal to the pill button only
 * - `data-spoiler-show-pill`        — set to `'false'` to hide the pill label button
 * - `data-spoiler-loading-label`    — pill text while fetching (default: `'Loading…'`)
 * - `data-spoiler-error-label`      — pill text on failure (default: `'Failed — retry?'`)
 * - `data-spoiler-class`            — extra CSS class added to the root element
 * - `data-spoiler-icon`             — pill icon: `'false'` hides it, any other string replaces the default 👁
 *
 * @param scope - Root element to search within. Defaults to `document`.
 */
export function initSpoilers(scope?: Document | HTMLElement): void;

/**
 * Encodes a string to Base64 with full Unicode support.
 * Use this to prepare content before embedding it in your HTML or JS.
 */
export function encodeBase64(str: string): string;

/**
 * Decodes a Base64 string with full Unicode support.
 */
export function decodeBase64(b64: string): string;

export default createSpoiler;
