import catalog from "./catalog.json" with { type: "json" };
import { address, defaults, type Link } from "./data.ts";
const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
type Brand = { label: string; icon?: string; color?: string; glyph?: string };
const names = new Map<string, Brand>(),
  hosts = new Map<string, Brand>();
for (const [id, [label, color, glyph]] of Object.entries(catalog)) {
  const brand = { label, color, glyph };
  names.set(normalize(label), brand);
  names.set(id, brand);
}
for (const { links } of defaults.groups)
  for (const link of links) {
    if (!link.icon) continue;
    const brand = { label: link.title, icon: link.icon, color: link.color };
    names.set(normalize(link.title), brand);
    hosts.set(new URL(link.url).hostname, brand);
  }
for (const label of ["DeepSeek", "Cursor"])
  names.set(normalize(label), { label, icon: normalize(label) });
for (const [key, id] of Object.entries({
  b站: "哔哩哔哩",
  bilibili: "哔哩哔哩",
  微信: "wechat",
  支付宝: "alipay",
  谷歌: "google",
  谷歌云: "googlecloud",
  谷歌云端硬盘: "云端硬盘",
  网飞: "netflix",
  奈飞: "netflix",
  油管: "youtube",
  推特: "x",
  twitter: "x",
  亚马逊: "amazonprime",
  淘宝: "taobao",
  百度: "baidu",
  qq: "tencentqq",
  aws: "amazonwebservices",
  谷歌邮箱: "gmail",
  深度求索: "deepseek",
})) {
  const brand = names.get(id);
  if (brand) names.set(key, brand);
}
for (const [host, id] of Object.entries({
  "notion.com": "notion",
  "spotify.com": "spotify",
  "youtu.be": "youtube",
  "b23.tv": "bilibili",
  "chat.openai.com": "chatgpt",
  "music.youtube.com": "youtubemusic",
  "cloud.google.com": "googlecloud",
  "photos.google.com": "googlephotos",
  "play.google.com": "googleplay",
  "aws.amazon.com": "aws",
  "music.apple.com": "applemusic",
  "tv.apple.com": "appletv",
  "t.me": "telegram",
  "weixin.qq.com": "wechat",
})) {
  const brand = names.get(id);
  if (brand) hosts.set(host, brand);
}
export function matchBrand(title: string, url: string) {
  const href = address(url.trim());
  if (href) {
    const host = new URL(href).hostname.replace(/\.$/, "");
    const parts = host.split(".");
    const suffix = /\.(com\.cn|co\.uk|com\.au|co\.jp|net\.cn)$/.test(host)
      ? 2
      : 1;
    for (let i = 0; i < parts.length - suffix; i++) {
      const found = hosts.get(parts.slice(i).join("."));
      if (found) return found;
    }
    const key = parts.at(-suffix - 1);
    if (key && names.has(normalize(key))) return names.get(normalize(key));
  }
  return names.get(normalize(title));
}
export function appearance(link: Link): Brand {
  if (link.image) return { label: "自定义图标" };
  if (link.icon)
    return {
      label: matchBrand(link.title, link.url)?.label ?? link.title,
      icon: link.icon,
      color: link.color,
    };
  return (
    matchBrand(link.title, link.url) ?? { label: "首字母", color: link.color }
  );
}
