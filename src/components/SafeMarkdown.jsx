import React from 'react';

function isSafeHref(url) {
  const s = String(url || '').trim();
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:';
  } catch {
    return false;
  }
}

function renderInline(text, keyPrefix) {
  const tokens = [];
  const pattern = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;
  let lastIndex = 0;
  let match;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const key = `${keyPrefix}-${i++}`;
    if (match[2]) {
      tokens.push(<strong key={key}>{match[2]}</strong>);
    } else if (match[3]) {
      tokens.push(<em key={key}>{match[3]}</em>);
    } else if (match[4]) {
      tokens.push(<code key={key} className="smd-code">{match[4]}</code>);
    } else if (match[5] && match[6]) {
      if (isSafeHref(match[6])) {
        const external = /^https?:\/\//i.test(match[6]);
        tokens.push(
          <a
            key={key}
            href={match[6]}
            className="smd-link"
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer noopener' : undefined}
          >
            {match[5]}
          </a>
        );
      } else {
        tokens.push(match[5]);
      }
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

/**
 * XSS-safe Markdown renderer (zero dangerouslySetInnerHTML).
 */
export default function SafeMarkdown({ content = '' }) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let listType = null;
  let listItems = [];

  const flushList = (keySeed) => {
    if (!listType || listItems.length === 0) return;
    if (listType === 'ul') {
      blocks.push(<ul key={`ul-${keySeed}`} className="smd-list">{listItems}</ul>);
    } else {
      blocks.push(<ol key={`ol-${keySeed}`} className="smd-list">{listItems}</ol>);
    }
    listType = null;
    listItems = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (/^(-{3,}|\*{3,})$/.test(line)) {
      flushList(idx);
      blocks.push(<hr key={`hr-${idx}`} className="smd-hr" />);
      return;
    }
    if (line.startsWith('### ')) {
      flushList(idx);
      blocks.push(<h3 key={`h3-${idx}`} className="smd-h3">{renderInline(line.slice(4), `h3-${idx}`)}</h3>);
      return;
    }
    if (line.startsWith('## ')) {
      flushList(idx);
      blocks.push(<h2 key={`h2-${idx}`} className="smd-h2">{renderInline(line.slice(3), `h2-${idx}`)}</h2>);
      return;
    }
    if (line.startsWith('# ')) {
      flushList(idx);
      blocks.push(<h2 key={`h1-${idx}`} className="smd-h1">{renderInline(line.slice(2), `h1-${idx}`)}</h2>);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      if (listType !== 'ul') {
        flushList(idx);
        listType = 'ul';
      }
      listItems.push(<li key={`li-${idx}`}>{renderInline(line.replace(/^[-*•]\s+/, ''), `li-${idx}`)}</li>);
      return;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (listType !== 'ol') {
        flushList(idx);
        listType = 'ol';
      }
      listItems.push(<li key={`oli-${idx}`}>{renderInline(line.replace(/^\d+\.\s+/, ''), `oli-${idx}`)}</li>);
      return;
    }
    if (line.startsWith('> ')) {
      flushList(idx);
      blocks.push(<blockquote key={`bq-${idx}`} className="smd-quote">{renderInline(line.slice(2), `bq-${idx}`)}</blockquote>);
      return;
    }
    flushList(idx);
    blocks.push(<p key={`p-${idx}`} className="smd-p">{renderInline(line, `p-${idx}`)}</p>);
  });

  flushList('end');

  return <div className="smd-root">{blocks}</div>;
}
