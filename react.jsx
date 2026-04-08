/**
 * spoiler-ui/react
 * Optional React wrapper — import only if you use React.
 */

import { useState, useRef, useEffect, forwardRef } from 'react';
import { decodeBase64 } from './spoiler.js';

export const Spoiler = forwardRef(function Spoiler({
  children,
  label = 'Spoiler',
  blurAmount = 6,
  revealOnClick = true,
  animationDuration = 300,
  className = '',
  src = null,
  fetchOptions = {},
  responseType = 'text',
  encoded = false,
  icon = undefined,
  showPill = true,
  loadingLabel = 'Loading\u2026',
  errorLabel = 'Failed \u2014 retry?',
  renderPill = null,
  onReveal = null,
  onError = null,
}, ref) {
  // State machine: 'idle' | 'loading' | 'error' | 'revealed'
  const [state, setState] = useState('idle');
  const [fetchedContent, setFetchedContent] = useState(null);
  const abortRef = useRef(null);

  // Abort in-flight fetch on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  const isRevealed = state === 'revealed';

  // icon === false/null → hide; icon === string → custom; undefined → CSS default (👁)
  const noIcon = icon === false || icon === null;
  const rootStyle = /** @type {React.CSSProperties} */ ({
    '--spoiler-blur': `${blurAmount}px`,
    '--spoiler-duration': `${animationDuration}ms`,
    ...(typeof icon === 'string' && { '--spoiler-icon': `'${icon}'` }),
  });

  const pillLabel = state === 'loading' ? loadingLabel
                  : state === 'error'   ? errorLabel
                  : label;

  async function handleActivate() {
    if (state === 'loading') return;
    if (state !== 'idle' && state !== 'error') return;

    if (src) {
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      setState('loading');

      try {
        const res = await fetch(src, { signal: abortRef.current.signal, ...fetchOptions });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();

        if (abortRef.current.signal.aborted) return;

        setFetchedContent(text);
        setState('revealed');
        onReveal?.(text);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setState('error');
        console.error('[spoiler-ui] Fetch failed:', err);
        onError?.(err);
      }
    } else if (encoded) {
      if (typeof children !== 'string') {
        console.warn('[spoiler-ui] `encoded` prop requires `children` to be a Base64 string.');
        setState('revealed');
        onReveal?.();
        return;
      }
      try {
        const decoded = decodeBase64(children);
        setFetchedContent(decoded);
        setState('revealed');
        onReveal?.(decoded);
      } catch (err) {
        console.error('[spoiler-ui] Failed to decode Base64 payload:', err);
        setState('error');
        onError?.(err);
      }
    } else {
      setState('revealed');
      onReveal?.();
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleActivate();
    }
  }

  // Determine what to render inside the inner span.
  // When encoded (pre-reveal) or src-only (no placeholder), render a non-breaking
  // space so __inner has real line-height. The root also gets data-empty so CSS
  // switches it to inline-block with min-width — the absolute overlay needs a
  // proper rectangular containing block, not just an inline line box.
  const noPlaceholder = !isRevealed && fetchedContent === null && (encoded || (!children && src));
  let innerContent;
  if (fetchedContent !== null) {
    innerContent = responseType === 'html'
      ? <span dangerouslySetInnerHTML={{ __html: fetchedContent }} />
      : fetchedContent;
  } else if (noPlaceholder) {
    innerContent = '\u00A0';
  } else {
    innerContent = children;
  }

  return (
    <span
      ref={ref}
      className={['spoiler-ui', className].filter(Boolean).join(' ')}
      data-state={state}
      data-revealed={isRevealed ? 'true' : 'false'}
      {...(noPlaceholder && { 'data-empty': '' })}
      {...(noIcon && { 'data-no-icon': '' })}
      {...(!showPill && { 'data-no-pill': '' })}
      style={rootStyle}
      onClick={revealOnClick && !isRevealed ? handleActivate : undefined}
      onKeyDown={!isRevealed ? handleKeyDown : undefined}
      tabIndex={isRevealed ? undefined : 0}
      role={isRevealed ? undefined : 'button'}
      aria-label={isRevealed ? undefined : `Reveal ${label}`}
      aria-expanded={isRevealed ? undefined : 'false'}
    >
      <span className="spoiler-ui__inner">{innerContent}</span>

      {!isRevealed && (
        <span
          className="spoiler-ui__overlay"
          onClick={!revealOnClick ? (e) => { e.stopPropagation(); handleActivate(); } : undefined}
          aria-hidden="true"
        >
          <span className="spoiler-ui__pill">
            {renderPill ? renderPill({ state, label: pillLabel }) : pillLabel}
          </span>
        </span>
      )}
    </span>
  );
});

export default Spoiler;
