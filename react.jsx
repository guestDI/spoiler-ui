/**
 * spoiler-ui/react
 * Optional React wrapper — import only if you use React.
 */

import { useState, useRef, useEffect } from 'react';
import { decodeBase64 } from './spoiler.js';

export function Spoiler({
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
  onReveal = null,
}) {
  // State machine: 'idle' | 'loading' | 'error' | 'revealed'
  const [state, setState] = useState('idle');
  const [fetchedContent, setFetchedContent] = useState(null);
  const abortRef = useRef(null);

  // Abort in-flight fetch on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  const isRevealed = state === 'revealed';

  const rootStyle = {
    '--spoiler-blur': `${blurAmount}px`,
    '--spoiler-duration': `${animationDuration}ms`,
  };

  const pillLabel = state === 'loading' ? 'Loading\u2026'
                  : state === 'error'   ? 'Failed \u2014 retry?'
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
      }
    } else if (encoded && typeof children === 'string') {
      const decoded = decodeBase64(children);
      setFetchedContent(decoded);
      setState('revealed');
      onReveal?.(decoded);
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

  // Determine what to render inside the inner span
  let innerContent;
  if (fetchedContent !== null) {
    innerContent = responseType === 'html'
      ? <span dangerouslySetInnerHTML={{ __html: fetchedContent }} />
      : fetchedContent;
  } else if (encoded) {
    // Don't render encoded string as visible (even blurred) text — keep inner empty
    innerContent = null;
  } else {
    innerContent = children;
  }

  return (
    <span
      className={['spoiler-ui', className].filter(Boolean).join(' ')}
      data-state={state}
      data-revealed={isRevealed ? 'true' : 'false'}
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
          <span className="spoiler-ui__pill">{pillLabel}</span>
        </span>
      )}
    </span>
  );
}

export default Spoiler;
