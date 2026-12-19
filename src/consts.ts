export const SITE = {
  name: { zh: '薛定谔的站点', en: "Schrödinger's Site" },
  author: { zh: '薛广俭', en: 'Xue Guangjian' },
  photographer: { zh: '薛定谔', en: 'Schedinger' },
  handle: 'schedinger',
  role: { zh: '星联CSVA摄影师 / 物理专业学生', en: 'CSVA Astrophotographer / Physics Student' },
  location: { zh: '中国 · 杭州 · 济南 · 西安', en: "Hangzhou / Jinan / Xi'an, China" },
  email: '2543165843@qq.com',
  wechat: 'schedinger',
  github: 'https://github.com/xue-ding-e-a',
  since: 2018,
  worksCount: 10,
} as const;

export const NAV = [
  { key: 'photo', href: '/photo' },
  { key: 'dev', href: '/dev' },
  { key: 'index', href: '/index' },
  { key: 'about', href: '/about' },
] as const;

export const PHOTO_NAV = [
  { key: 'photo', href: '/photo' },
  { key: 'works', href: '/works' },
  { key: 'series', href: '/collections' },
  { key: 'about', href: '/about' },
] as const;

export const DEV_NAV = [
  { key: 'dev', href: '/dev' },
  { key: 'projects', href: '/projects' },
  { key: 'build', href: '/build' },
  { key: 'about', href: '/dev/about' },
] as const;
