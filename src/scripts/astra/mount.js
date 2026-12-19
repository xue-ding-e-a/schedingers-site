import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { AstraSolHero } from './hero.js';

export function mount(host) {
  const root = createRoot(host);
  root.render(createElement(AstraSolHero, { intro: { current: { elapsed: 0 } } }));
  document.addEventListener('astro:before-swap', () => root.unmount(), { once: true });
}
