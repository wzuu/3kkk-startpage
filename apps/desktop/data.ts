export type Link = {
  title: string;
  url: string;
  icon?: string;
  image?: string;
  color?: string;
};
function link(
  title: string,
  host: string,
  icon?: string,
  color?: string,
): Link {
  return {
    title,
    url: "https://" + host,
    ...(icon ? { icon } : {}),
    ...(color ? { color } : {}),
  };
}
const common = [
  link("Google", "google.com", "google-icon"),
  link("Gmail", "mail.google.com", "google-gmail"),
  link("YouTube", "youtube.com", "youtube-icon"),
  link("GitHub", "github.com", "github-icon", "#18191d"),
  link("ChatGPT", "chatgpt.com", "openai-icon", "#12ae91"),
  link("Gemini", "gemini.google.com", "google-gemini-icon"),
  link("Notion", "notion.so", "notion-icon"),
  link("Figma", "figma.com", "figma", "#202124"),
  link("哔哩哔哩", "bilibili.com", "bilibili", "#fb7299"),
  link("知乎", "zhihu.com", "zhihu", "#1772fa"),
  link("Spotify", "open.spotify.com", "spotify-icon", "#17181a"),
  link("Pinterest", "pinterest.com", "pinterest"),
];
export const preferences = {
  date: true,
  calendarWide: false,
  weatherWide: false,
  vertical: false,
  sunday: false,
  tools: false,
  copyWidget: false,
  assetWidget: false,
  pinAsset: false,
  pinSubs: false,
  subsBadge: false,
  subsCalendar: false,
  subsWidget: false,
  subsAmounts: false,
  subsSearch: false,
  widgetGap: 16,
  weather: true,
  city: "",
  lat: 0,
  lon: 0,
  fahrenheit: false,
  transparency: 80,
  dockBlur: 20,
  gap: 14,
  labels: true,
  zoom: true,
};
const sampleNav = [
  link("博客", "www.cnblogs.com"),
  link("次元档案", "bangumi.tv"),
  link("学习", "developer.mozilla.org/zh-CN/"),
  link("我的出行", "map.baidu.com"),
];
export const defaults = {
  nav: [] as Link[],
  groups: [
    { name: "常用", links: common },
    {
      name: "工作",
      links: [
        common[1],
        link("云端硬盘", "drive.google.com", "google-drive"),
        link("日历", "calendar.google.com", "google-calendar"),
        ...common.slice(3, 8),
      ],
    },
    {
      name: "娱乐",
      links: [
        common[2],
        common[8],
        common[10],
        link("Netflix", "netflix.com", "netflix-icon", "#111"),
        link("Discord", "discord.com", "discord-icon"),
        link("Reddit", "reddit.com", "reddit-icon"),
      ],
    },
  ],
  active: 0,
  night: false,
  newTab: true,
  ...preferences,
  clock: true,
  showNav: true,
  brightness: 100,
  blur: 0,
  size: 50,
  engine: "Google",
  wall: "山湖",
};
export const engines: Record<string, string> = {
  Google: "https://www.google.com/search?q=",
  Bing: "https://www.bing.com/search?q=",
  百度: "https://www.baidu.com/s?wd=",
  DuckDuckGo: "https://duckduckgo.com/?q=",
};
export function address(text: string) {
  try {
    const url = new URL(/^[a-z]+:/i.test(text) ? text : "https://" + text);
    if (["http:", "https:"].includes(url.protocol) && url.hostname)
      return url.href;
  } catch {}
  return "";
}
export function readBackup(raw: string): typeof defaults {
  const saved = JSON.parse(raw);
  const obj = { ...preferences, ...saved };
  if (!("tools" in saved)) {
    if (JSON.stringify(saved.nav) === JSON.stringify(sampleNav)) obj.nav = [];
    const wasDefault =
      saved.pinSubs &&
      saved.subsBadge &&
      saved.subsCalendar &&
      saved.subsWidget &&
      !saved.subsSearch &&
      !saved.subsAmounts;
    if (wasDefault)
      obj.pinSubs = obj.subsBadge = obj.subsCalendar = obj.subsWidget = false;
    else
      obj.tools = !!(
        obj.pinSubs ||
        obj.subsCalendar ||
        obj.subsWidget ||
        obj.subsSearch
      );
  }
  // v0.2 hid the navigation by default. Restore it once for the new menu bar.
  if (!("calendarWide" in saved) && saved.showNav === false) obj.showNav = true;
  for (const [value, min, max] of [
    [obj.lat, -90, 90],
    [obj.lon, -180, 180],
    [obj.transparency, 0, 100],
    [obj.gap, 6, 30],
    [obj.widgetGap, 8, 32],
    [obj.dockBlur, 0, 40],
  ])
    if (!Number.isFinite(value) || value < min || value > max)
      throw Error("Invalid setting");
  const valid = (l: Link) =>
    typeof l.title === "string" &&
    l.title.trim() &&
    (!l.image || /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(l.image)) &&
    typeof l.url === "string" &&
    address(l.url) &&
    /^https?:\/\//i.test(l.url) &&
    (!l.icon || /^[a-z0-9-]+$/.test(l.icon));
  if (
    !Array.isArray(obj.nav) ||
    !Array.isArray(obj.groups) ||
    ![obj.brightness, obj.blur, obj.size].every(Number.isFinite) ||
    obj.brightness < 30 ||
    obj.brightness > 120 ||
    obj.blur < 0 ||
    obj.blur > 24 ||
    obj.size < 36 ||
    obj.size > 68 ||
    !obj.nav.every(valid) ||
    !obj.groups.every(
      (g: (typeof defaults.groups)[number]) =>
        typeof g.name === "string" && g.links.every(valid),
    ) ||
    !Number.isInteger(obj.active) ||
    !obj.groups[obj.active] ||
    !Object.hasOwn(engines, obj.engine) ||
    Object.entries(defaults).some(([k, v]) => typeof obj[k] !== typeof v)
  )
    throw Error();
  return obj;
}

export type Config = typeof defaults;
export type Patch = (update: Partial<Config>) => void;
