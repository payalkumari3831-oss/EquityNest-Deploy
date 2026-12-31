import { useEffect } from 'react';

const DEFAULT_TITLE = 'INVESQORA – Invest Beyond the Ordinary';
const DEFAULT_DESC = 'AI-Powered Investment Platform. Track. Analyze. Grow.';
const DEFAULT_IMAGE = 'https://equitynestdeploy.vercel.app/og-image.png';

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function SeoHead({ title, description, image, url }) {
  useEffect(() => {
    const finalTitle = title || DEFAULT_TITLE;
    const finalDesc = description || DEFAULT_DESC;
    const finalImg = image || DEFAULT_IMAGE;
    const finalUrl = url || window.location.href;

    document.title = finalTitle;
    setMeta('name', 'description', finalDesc);
    setMeta('property', 'og:title', finalTitle);
    setMeta('property', 'og:description', finalDesc);
    setMeta('property', 'og:image', finalImg);
    setMeta('property', 'og:url', finalUrl);
    setMeta('name', 'twitter:title', finalTitle);
    setMeta('name', 'twitter:description', finalDesc);
    setMeta('name', 'twitter:image', finalImg);
  }, [title, description, image, url]);

  return null;
}
