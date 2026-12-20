import { getWork, type Work } from './works';

const anchor = getWork('galactic-arch-snow-mountain')!;
const baseRatio = anchor.height / anchor.width;
const scales: Record<string, number> = { 'stars-fall-on-village': 1.25 };
export const mobilePhotoGap = '24px';

export function mobileWorkWidth(work: Work) {
  if (work.height > work.width) return `calc((100cqw - ${mobilePhotoGap}) / 2)`;
  const scale = scales[work.slug] ?? 1;
  return `${(baseRatio * (work.width / work.height) * scale * 100).toFixed(4)}cqw`;
}
