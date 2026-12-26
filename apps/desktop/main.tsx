import { Avatar, Button } from "../../packages/ui/core";
import { useLandscape } from "./wallpaper";
import { useIdentity, backup, useDesktop, type Profile } from "./identity";
import { ShortcutIcon } from "./ShortcutIcon";
import { appearance } from "./brands";
import "../register";
import { SubscriptionPin } from "./SubscriptionPin";
import {
  Ledger,
  useLedger,
  SubscriptionSummary,
} from "../../packages/widgets/Subscriptions";
import {
  subscriptionURL,
  type Intent,
} from "../../packages/storage/subscriptions";
import {
  lazy,
  Suspense,
  useEffect,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  Moon,
  Sun,
  Search,
  Settings,
  Image,
  Plus,
  X,
  Globe,
  Bookmark,
  Palette,
  Layers,
  LayoutGrid,
  CloudSun,
  Folders,
  Link2,
  Database,
  Info,
  ArrowUp,
  ChevronRight,
} from "lucide-react";
import { GlassButton, GlassTabs, ProgressiveGlass } from "./ProgressiveGlass";
const GlassSearch = lazy(() =>
  import("../../packages/ui/liquid-glass/glass-search").then((m) => ({
    default: m.GlassSearch,
  })),
);
const Switch = lazy(
  () => import("../../packages/ui/liquid-glass/controls/Switch"),
);
const RangeSlider = lazy(
  () => import("../../packages/ui/liquid-glass/controls/RangeSlider"),
);
import { defaults, engines, address, readBackup, type Link } from "./data";
import "./style.css";

import { ToolIcon, ToolMenu, AssetIcon, launchAssets } from "./ToolMenu";
import { Widgets, Cities, Clock } from "../../packages/widgets/Widgets";
import { DockLinks } from "./DockLinks";
import { useDialogs } from "./Dialogs";
const categories = [
  ["外观", Palette],
  ["壁纸", Image],
  ["Dock", LayoutGrid],
  ["小组件", LayoutGrid],
  ["天气", CloudSun],
  ["工具", Layers],
  ["搜索", Search],
  ["分组", Folders],
  ["导航", Link2],
  ["数据", Database],
  ["关于", Info],
] as const;
function Circle({
  title,
  children,
  click,
}: {
  title: string;
  children: ReactNode;
  click: () => void;
}) {
  return (
    <GlassButton
      className="circle"
      aria-label={title}
      data-hint={title}
      onClick={click}
      tint={0.14}
    >
      {children}
    </GlassButton>
  );
}
function Finder({
  links,
  bills,
  viewBill,
  engine,
  open,
}: {
  links: Link[];
  bills: { name: string; id: number }[];
  viewBill: (id: number) => void;
  engine: string;
  open: (url: string) => void;
}) {
  const layers = useMemo(
    () => [
      {
        value: "local",
        label: "快捷方式",
        icon: <Bookmark />,
        items: links.map((l, i) => ({
          label: l.title,
          value: String(i),
          description: new URL(l.url).hostname,
          keywords: [l.url],
        })),
      },
      ...(bills.length
        ? [
            {
              value: "bills",
              label: "订阅",
              icon: <Layers />,
              items: bills.map((b) => ({
                label: b.name,
                value: String(b.id),
                description: "查看订阅详情",
              })),
            },
          ]
        : []),
      {
        value: "web",
        label: engine,
        icon: <Globe />,
        search: async (q: string) => {
          const url = /^(https?:\/\/|[^\s/]+\.[^\s/]+)/i.test(q)
            ? address(q)
            : "";
          return q.trim()
            ? [
                {
                  value: url || engines[engine] + encodeURIComponent(q),
                  label: url ? "访问 " + url : engine + " 搜索「" + q + "」",
                },
              ]
            : [];
        },
      },
    ],
    [links, engine, bills],
  );
  useEffect(() => {
    const timer = setInterval(() => {
      const field = document.querySelector<HTMLInputElement>(".finder input");
      if (field) {
        field.focus();
        clearInterval(timer);
      }
    }, 30);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="finder">
      <GlassSearch
        className="w-full"
        layers={layers}
        label="搜索"
        placeholder="搜索快捷方式或输入网址"
        tempo="quick"
        limit={7}
        onAction={(item, layer) =>
          layer.value === "bills"
            ? viewBill(Number(item.value))
            : open(
                layer.value === "local"
                  ? links[Number(item.value)].url
                  : item.value,
              )
        }
      />
    </section>
  );
}
function Root() {
  const profile = useIdentity();
  return <App key={profile?.id || "guest"} profile={profile} />;
}
function App({ profile }: { profile: Profile | null }) {
  function openBill(intent: Intent) {
    show("");
    if (intent.page === "account") {
      window.open(
        "https://id.3kkk.cn/account",
        "_blank",
        "noopener,noreferrer",
      );
      return;
    }
    window.open(subscriptionURL(intent), "_blank", "noopener,noreferrer");
  }
  const launch = () => openBill({ page: "calendar" });
  const { ask, notify, ui, question } = useDialogs();
  const { d, save, syncState, resolveSync } = useDesktop(profile?.id);
  const wallpaper = profile ? "wallpaper." + profile.id : "wallpaper";
  const { snapshot, status, refresh, setMonth } = useLedger(d);
  function importGuest() {
    try {
      const guest = readBackup(localStorage.getItem("3kkk.v1") || "");
      ask({
        title: "复制游客桌面到当前账户？",
        message:
          "本机游客的链接、分组和偏好（含天气位置）将替换当前账户桌面并同步。游客数据保留在本机。",
        action: "复制",
        accept: () => save(guest),
      });
    } catch {
      notify("本机没有可导入的游客配置");
    }
  }
  async function transfer(upload: boolean) {
    if (!profile) return;
    try {
      const { version, payload } = await backup(profile.id);
      if (!upload && (!payload || payload === "null"))
        return notify("当前账户没有云端备份");
      const next = upload ? null : readBackup(payload!);
      ask({
        title: upload
          ? "上传到「" + profile.alias + "」？"
          : "从「" + profile.alias + "」恢复？",
        message: upload
          ? "链接、城市坐标和偏好设置将上传并覆盖云端备份，不含本地壁纸。"
          : "此浏览器的链接和设置将被覆盖。",
        action: upload ? "上传" : "恢复",
        accept: async () => {
          if (next) {
            save(next);
            notify("已恢复云端备份");
            return;
          }
          try {
            await backup(profile.id, { version, payload: JSON.stringify(d) });
            notify("已上传云端备份");
          } catch (e) {
            notify(
              e instanceof Error && e.message === "409"
                ? "其他设备已更新备份，请重试"
                : "上传失败，请检查登录状态和备份大小",
            );
          }
        },
      });
    } catch {
      notify("无法读取云端备份");
    }
  }
  const [tab, select] = useState("外观");
  function settings(page: string) {
    select(page);
    show("设置");
  }
  const [panel, show] = useState("");
  const [edit, setEdit] = useState({ nav: false, index: -1, back: "" });
  const [photo, setPhoto] = useState("");
  const [draft, setDraft] = useState({ title: "", url: "" });
  const [iconData, setIconData] = useState<string>();
  const [error, warn] = useState("");

  const patch = (changes: Partial<typeof d>) =>
    save((previous) => ({ ...previous, ...changes }));
  const groups = structuredClone(d.groups);
  const nav = d.nav.slice();
  const list = edit.nav ? nav : groups[d.active].links;
  const preview = { ...draft, image: iconData };
  const brand = appearance(preview);
  function editor(index = -1, nav = false) {
    const original = (nav ? d.nav : d.groups[d.active].links)[index];
    setDraft({ title: original?.title ?? "", url: original?.url ?? "" });
    setIconData(original?.image);
    setEdit({ index, nav, back: panel });
    warn("");
    show("编辑");
  }
  function close() {
    show(panel === "编辑" ? edit.back : "");
    warn("");
  }
  const needsPhoto =
    d.wall === "本地图片" || (panel === "设置" && tab === "壁纸");
  useEffect(() => {
    if (!needsPhoto || photo) return;
    let active = true;
    get<Blob>(wallpaper)
      .then((file) => {
        if (active && file) setPhoto(URL.createObjectURL(file));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [needsPhoto, wallpaper, photo]);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (question) return;
      if (e.key === "Escape") close();
      if (panel) return;
      if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key === "k")) {
        e.preventDefault();
        show("搜索");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  const target = d.newTab ? "_blank" : "_self";
  const walls: Record<string, string> = {
    山湖: useLandscape(),
    极光: "radial-gradient(ellipse at 25% 100%,#04b9ab,transparent 67%),linear-gradient(135deg,#141734,#423480)",
    暮色: "linear-gradient(165deg,#28285b,#b47594 66%,#f6b686)",
    深蓝: "linear-gradient(135deg,#183866,#051536)",
  };
  if (photo) walls["本地图片"] = "url(" + photo + ")";
  const name =
    panel === "编辑"
      ? (edit.index < 0 ? "添加" : "编辑") + (edit.nav ? "导航" : "快捷方式")
      : panel;
  return (
    <main className={d.night ? "dark" : ""}>
      <div
        className="wall"
        style={{
          backgroundImage: walls[d.wall] || walls.山湖,
          filter:
            "brightness(" +
            d.brightness * (d.night ? 0.58 : 1) +
            "%) blur(" +
            d.blur +
            "px)",
        }}
      />
      <header inert={!!panel}>
        <button
          className="account-entry"
          aria-label={profile ? "账户中心" : "登录三块"}
          title={profile?.alias || "登录三块"}
          onClick={() => openBill({ page: "account" })}
        >
          <Avatar src={profile?.avatar} size={23} />
          <span>{profile?.alias || "登录三块"}</span>
        </button>
        {syncState === "conflict" && (
          <button onClick={() => settings("数据")}>处理同步冲突</button>
        )}
        {d.showNav && d.nav.length > 0 && (
          <nav>
            {d.nav.map((l, i) => (
              <a
                key={i}
                href={l.url}
                target={target}
                rel="noreferrer"
                onContextMenu={(e) => {
                  e.preventDefault();
                  editor(i, true);
                }}
              >
                {l.title}
              </a>
            ))}
          </nav>
        )}
        {d.tools && (
          <ToolMenu launch={launch} manage={() => settings("工具")} />
        )}
        <aside>
          <button
            className="theme-icon"
            aria-label={d.night ? "日间模式" : "夜间模式"}
            title={d.night ? "日间模式" : "夜间模式"}
            onClick={() => patch({ night: !d.night })}
          >
            {d.night ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          {d.clock && <Clock />}
        </aside>
      </header>
      <div inert={!!panel}>
        <Ledger.Provider
          value={{
            snapshot,
            open: openBill,
            amounts: d.subsAmounts,
            calendar: d.tools && d.subsCalendar,
            setMonth,
          }}
        >
          <Widgets d={d} settings={() => settings("天气")}>
            {d.tools && d.assetWidget && (
              <iframe
                className="tile wide asset-widget"
                key={"asset-" + (profile?.id || "guest")}
                title="三块资产概览"
                src={
                  "https://asset.3kkk.cn/widget?theme=" +
                  (d.night ? "dark" : "light")
                }
                referrerPolicy="no-referrer"
              />
            )}
            {d.tools && d.copyWidget && (
              <iframe
                key={profile?.id || "guest"}
                className="tile wide copy-widget"
                title="Copy 常用语"
                src={
                  "https://copy.3kkk.cn/widget?theme=" +
                  (d.night ? "dark" : "light")
                }
                allow="clipboard-write"
                referrerPolicy="no-referrer"
              />
            )}
            {d.tools && d.subsWidget && (
              <SubscriptionSummary
                status={status}
                refresh={refresh}
                toggle={() => patch({ subsAmounts: !d.subsAmounts })}
              />
            )}
          </Widgets>
        </Ledger.Provider>
      </div>
      <footer inert={!!panel}>
        <section className="center">
          {d.groups.length > 1 && (
            <div className="tabs">
              <GlassTabs
                size="sm"
                className="segments bg-white/15"
                highlightClassName="bg-white/30"
                aria-label="快捷分组"
                options={d.groups.map((g, i) => ({
                  value: String(i),
                  label: g.name,
                }))}
                value={String(d.active)}
                onValueChange={(v) => patch({ active: Number(v) })}
              />
            </div>
          )}
          <div
            className="dock"
            style={{
              backgroundColor:
                "rgba(170,201,240," + (1 - d.transparency / 100) + ")",
              backdropFilter: "blur(" + d.dockBlur + "px) saturate(135%)",
            }}
          >
            <DockLinks
              d={d}
              key={d.active}
              editor={editor}
              reorder={(links) => {
                groups[d.active].links = links;
                patch({ groups });
              }}
            />
            {d.tools && d.pinAsset && (
              <Circle title="三块资产" click={launchAssets}>
                <AssetIcon />
              </Circle>
            )}
            {d.tools && d.pinSubs && (
              <>
                <span className="divider" />
                <SubscriptionPin
                  d={d}
                  patch={patch}
                  count={snapshot?.badge ?? 0}
                  open={openBill}
                  launch={launch}
                />
              </>
            )}
            <span className="divider" />
            <Circle title="搜索" click={() => show("搜索")}>
              <Search />
            </Circle>
            <Circle title="添加快捷方式" click={() => editor()}>
              <Plus />
            </Circle>
            <Circle title="设置" click={() => settings("外观")}>
              <Settings />
            </Circle>
          </div>
        </section>
      </footer>
      {panel && (
        <Suspense fallback={null}>
          <div
            className={"overlay " + (panel === "设置" ? "preferences" : "")}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            {panel === "搜索" ? (
              <Finder
                bills={d.tools && d.subsSearch ? (snapshot?.bills ?? []) : []}
                viewBill={(id) => openBill({ page: "detail", id })}
                links={Array.from(
                  new Map(
                    [...d.nav, ...d.groups.flatMap((g) => g.links)].map((l) => [
                      l.url,
                      l,
                    ]),
                  ).values(),
                )}
                engine={d.engine}
                open={(url) => {
                  window.open(url, target, "noopener");
                  close();
                }}
              />
            ) : (
              <section className="panel" role="dialog" aria-label={name}>
                {panel === "设置" && (
                  <div className="categories">
                    <h2>设置</h2>
                    {categories.map(([key, Icon]) => (
                      <button
                        key={key}
                        aria-pressed={key === tab}
                        onClick={() => select(key)}
                      >
                        <Icon size={18} />
                        {key}
                      </button>
                    ))}
                  </div>
                )}
                <div className="content" key={panel + tab}>
                  <h2>
                    {panel === "设置" ? tab : name}
                    <button aria-label="关闭" onClick={close}>
                      <X />
                    </button>
                  </h2>
                  {panel === "编辑" && (
                    <form
                      noValidate
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = new FormData(e.currentTarget);
                        const title = String(form.get("title")).trim(),
                          url = address(String(form.get("url")).trim());
                        if (!title || !url)
                          return warn("请填写名称和有效的 HTTP 或 HTTPS 网址");
                        const old = list[edit.index];
                        const link: Link =
                          old &&
                          new URL(old.url).hostname === new URL(url).hostname
                            ? { ...old, title, url }
                            : { title, url };
                        if (!edit.nav) {
                          if (iconData) link.image = iconData;
                          else delete link.image;
                        }
                        const dest = Number(form.get("group"));
                        if (edit.index >= 0) list.splice(edit.index, 1);
                        if (!edit.nav && dest !== d.active)
                          groups[dest].links.push(link);
                        else
                          list.splice(
                            edit.index < 0 ? list.length : edit.index,
                            0,
                            link,
                          );
                        patch({ groups, nav });
                        notify("已保存");
                        close();
                      }}
                    >
                      <label>
                        名称
                        <input
                          autoFocus
                          name="title"
                          required
                          maxLength={40}
                          value={draft.title}
                          onChange={(e) =>
                            setDraft({ ...draft, title: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        网址
                        <input
                          name="url"
                          required
                          placeholder="https://example.com"
                          value={draft.url}
                          onChange={(e) =>
                            setDraft({ ...draft, url: e.target.value })
                          }
                        />
                      </label>
                      {!edit.nav && (
                        <label>
                          分组
                          <select name="group" defaultValue={d.active}>
                            {groups.map((g, i) => (
                              <option value={i} key={i}>
                                {g.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      {!edit.nav && (
                        <>
                          <div className="icon-preview" aria-live="polite">
                            <ShortcutIcon link={preview} size={46} />
                            {iconData
                              ? "自定义图标"
                              : brand.icon || brand.glyph
                                ? "自动匹配 · " + brand.label
                                : "未匹配时使用首字母"}
                          </div>
                          <div className="row">
                            <label className="cursor-pointer">
                              {iconData
                                ? "已选择图标 · 更换"
                                : "上传自定义图标"}
                              <input
                                hidden
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    const image = await createImageBitmap(file);
                                    const canvas =
                                      document.createElement("canvas");
                                    canvas.width = canvas.height = 96;
                                    canvas
                                      .getContext("2d")!
                                      .drawImage(image, 0, 0, 96, 96);
                                    image.close();
                                    setIconData(canvas.toDataURL());
                                    warn("");
                                  } catch {
                                    warn("图片读取失败");
                                  }
                                }}
                              />
                            </label>
                            {(iconData ?? list[edit.index]?.image) && (
                              <button
                                type="button"
                                onClick={() => setIconData("")}
                              >
                                恢复自动匹配
                              </button>
                            )}
                          </div>
                        </>
                      )}
                      <p>{error}</p>
                      <div className="actions">
                        {edit.index >= 0 && (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => {
                              const removed = list[edit.index];
                              ask({
                                title: "删除「" + removed.title + "」？",
                                action: "删除",
                                message: "此操作会从当前列表移除该链接。",
                                accept: () => {
                                  list.splice(edit.index, 1);
                                  patch({ groups, nav });
                                  close();
                                  notify("已删除 " + removed.title, () =>
                                    save((prev) => {
                                      const next = structuredClone(prev);
                                      const dest = edit.nav
                                        ? next.nav
                                        : next.groups.find(
                                            (g) =>
                                              g.name ===
                                              d.groups[d.active].name,
                                          )?.links || next.groups[0].links;
                                      dest.splice(edit.index, 0, removed);
                                      return next;
                                    }),
                                  );
                                },
                              });
                            }}
                          >
                            删除
                          </button>
                        )}
                        <GlassButton
                          type="submit"
                          material="tinted"
                          className="bg-amber-300 text-black"
                        >
                          保存
                        </GlassButton>
                      </div>
                    </form>
                  )}
                  {panel === "设置" && tab === "壁纸" && (
                    <>
                      <div className="samples">
                        {Object.entries(walls).map(
                          ([title, backgroundImage]) => (
                            <button
                              key={title}
                              aria-pressed={title === d.wall}
                              style={{ backgroundImage }}
                              onClick={() => patch({ wall: title })}
                            >
                              {title}
                            </button>
                          ),
                        )}
                      </div>
                      <label className="upload">
                        上传本地图片
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              await set(wallpaper, file);
                              setPhoto(URL.createObjectURL(file));
                              patch({ wall: "本地图片" });
                            } catch {
                              notify("无法保存图片");
                            }
                          }}
                        />
                      </label>
                      <div className="spacer" />
                      <RangeSlider
                        label="亮度（%）"
                        min={30}
                        max={120}
                        value={d.brightness}
                        onChange={(brightness) => patch({ brightness })}
                      />
                      <div className="spacer" />
                      <RangeSlider
                        label="模糊（px）"
                        min={0}
                        max={24}
                        value={d.blur}
                        onChange={(blur) => patch({ blur })}
                      />
                      <button
                        className="row"
                        onClick={() =>
                          patch({ brightness: 100, blur: 0, wall: "山湖" })
                        }
                      >
                        恢复默认壁纸
                      </button>
                    </>
                  )}
                  {panel === "设置" && (
                    <>
                      {(
                        [
                          ["外观", "night", "夜间模式"],
                          ["小组件", "date", "显示日历"],
                          ["小组件", "weather", "显示天气"],
                          ["小组件", "sunday", "周日作为每周第一天"],
                          ["工具", "tools", "启用站内工具"],
                          ["工具", "pinAsset", "将三块资产固定到 Dock"],
                          ["小组件", "assetWidget", "显示资产与保修概览"],
                          ["工具", "pinSubs", "将三块订阅固定到 Dock"],
                          ["工具", "subsBadge", "Dock 待处理提醒角标"],
                          ["工具", "subsSearch", "允许本地搜索订阅名称"],
                          ["工具", "subsAmounts", "桌面显示订阅金额"],
                          ["小组件", "copyWidget", "显示 Copy 常用语"],
                          ["小组件", "subsWidget", "显示订阅摘要"],
                          ["小组件", "subsCalendar", "在日历中标记订阅"],
                          ["外观", "clock", "显示日期时间"],
                          ["外观", "showNav", "显示顶部导航"],
                          ["外观", "newTab", "在新标签页打开"],
                          ["天气", "weather", "显示天气"],
                          ["天气", "fahrenheit", "使用华氏温度"],
                          ["Dock", "labels", "悬停显示名称"],
                          ["Dock", "zoom", "悬停放大图标"],
                        ] as const
                      )
                        .filter(
                          ([page, k]) =>
                            page === tab &&
                            (d.tools ||
                              (!k.startsWith("subs") &&
                                k !== "pinAsset" &&
                                k !== "assetWidget" &&
                                k !== "pinSubs" &&
                                k !== "copyWidget")),
                        )
                        .map(([, k, title]) => (
                          <div className="row" key={k}>
                            <Switch
                              theme={d.night ? "dark" : "light"}
                              label={title}
                              labelSide="left"
                              size="sm"
                              checked={d[k]}
                              onChange={(v) => patch({ [k]: v })}
                            />
                          </div>
                        ))}
                      {tab === "工具" && !d.tools && (
                        <small>
                          开启后可在「小组件」中添加资产概览、Copy
                          常用语和订阅摘要。
                        </small>
                      )}
                      {tab === "工具" && d.tools && (
                        <>
                          <Button
                            className="row"
                            onClick={() =>
                              window.open(
                                "https://copy.3kkk.cn/",
                                "_blank",
                                "noopener,noreferrer",
                              )
                            }
                          >
                            打开 Copy 常用语
                            <ChevronRight size={16} />
                          </Button>
                          <Button className="row" onClick={launchAssets}>
                            <AssetIcon />
                            打开三块资产
                            <ChevronRight size={16} />
                          </Button>
                          <button className="row" onClick={launch}>
                            <ToolIcon />
                            打开三块订阅
                            <ChevronRight size={16} />
                          </button>
                          <small>
                            开启订阅组件后，桌面只读取所选摘要。游客账本仅保存在订阅站。隐藏金额时仍会显示名称和日期。摘要合计按美元估算。
                          </small>
                        </>
                      )}
                      {tab === "小组件" && (
                        <>
                          {(
                            [
                              ["calendarWide", "日历尺寸"],
                              ["weatherWide", "天气尺寸"],
                              ["vertical", "排列方向"],
                            ] as const
                          ).map(([key, label]) => (
                            <div className="row widget-option" key={key}>
                              {label}
                              <GlassTabs
                                size="sm"
                                aria-label={label}
                                options={[
                                  {
                                    value: "0",
                                    label:
                                      key === "vertical" ? "横向" : "正方形",
                                  },
                                  {
                                    value: "1",
                                    label: key === "vertical" ? "纵向" : "矩形",
                                  },
                                ]}
                                value={d[key] ? "1" : "0"}
                                onValueChange={(v) =>
                                  patch({ [key]: v === "1" })
                                }
                              />
                            </div>
                          ))}
                          <div className="slider">
                            <RangeSlider
                              label="组件间距（px）"
                              min={8}
                              max={32}
                              value={d.widgetGap}
                              onChange={(widgetGap) => patch({ widgetGap })}
                            />
                          </div>
                        </>
                      )}
                      {tab === "天气" && <Cities d={d} patch={patch} />}
                      {tab === "搜索" && (
                        <div className="row">
                          搜索引擎
                          <select
                            value={d.engine}
                            onChange={(e) => patch({ engine: e.target.value })}
                          >
                            {Object.keys(engines).map((k) => (
                              <option key={k}>{k}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {tab === "Dock" &&
                        (
                          [
                            ["transparency", "通透程度（%）", 0, 100],
                            ["dockBlur", "背景模糊（px）", 0, 40],
                            ["size", "图标大小（px）", 36, 68],
                            ["gap", "图标间距（px）", 6, 30],
                          ] as const
                        ).map(([key, label, min, max]) => (
                          <div className="slider" key={key}>
                            <RangeSlider
                              label={label}
                              min={min}
                              max={max}
                              value={d[key]}
                              onChange={(value) => patch({ [key]: value })}
                            />
                          </div>
                        ))}
                      {tab === "Dock" && (
                        <button
                          className="row"
                          onClick={() =>
                            ask({
                              title: "恢复 Dock 默认设置？",
                              message:
                                "重置悬停效果、通透程度、背景模糊、图标大小和间距。保留快捷方式、分组和排序。",
                              action: "恢复",
                              accept: () => {
                                const {
                                  labels,
                                  zoom,
                                  transparency,
                                  dockBlur,
                                  size,
                                  gap,
                                } = defaults;
                                patch({
                                  labels,
                                  zoom,
                                  transparency,
                                  dockBlur,
                                  size,
                                  gap,
                                });
                                notify("已恢复 Dock 默认设置");
                              },
                            })
                          }
                        >
                          恢复默认
                        </button>
                      )}
                      {tab === "分组" && (
                        <>
                          {groups.map((g, i) => (
                            <div className="row" key={i}>
                              <button
                                onClick={() => {
                                  ask({
                                    title: "重命名分组",
                                    initial: g.name,
                                    action: "保存",
                                    accept: (value) => {
                                      g.name = value;
                                      patch({ groups });
                                    },
                                  });
                                }}
                              >
                                {g.name} · {g.links.length}
                              </button>
                              {i > 0 && (
                                <button
                                  aria-label={"上移" + g.name}
                                  className="ml-auto mr-4"
                                  onClick={() => {
                                    const selected = groups[d.active];
                                    groups.splice(
                                      i - 1,
                                      0,
                                      ...groups.splice(i, 1),
                                    );
                                    patch({
                                      groups,
                                      active: groups.indexOf(selected),
                                    });
                                  }}
                                >
                                  <ArrowUp size={16} />
                                </button>
                              )}
                              {groups.length > 1 && (
                                <button
                                  aria-label={"删除" + g.name}
                                  onClick={() => {
                                    ask({
                                      title: "删除「" + g.name + "」分组？",
                                      action: "删除",
                                      message: "链接将移至首个剩余分组。",
                                      accept: () => {
                                        groups.splice(i, 1);
                                        groups[0].links.push(...g.links);
                                        patch({ groups, active: 0 });
                                        notify("分组已删除，链接已保留");
                                      },
                                    });
                                  }}
                                >
                                  <X size={16} />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            className="row"
                            onClick={() => {
                              ask({
                                title: "新建分组",
                                initial: "",
                                action: "添加",
                                accept: (name) =>
                                  patch({
                                    groups: [...groups, { name, links: [] }],
                                    active: groups.length,
                                  }),
                              });
                            }}
                          >
                            添加分组
                            <Plus size={16} />
                          </button>
                        </>
                      )}
                      {tab === "导航" && (
                        <>
                          {nav.map((l, i) => (
                            <div className="row" key={i}>
                              <button onClick={() => editor(i, true)}>
                                {l.title}
                              </button>
                              {i > 0 && (
                                <button
                                  aria-label={"上移" + l.title}
                                  onClick={() => {
                                    nav.splice(i - 1, 0, ...nav.splice(i, 1));
                                    patch({ nav });
                                  }}
                                >
                                  <ArrowUp size={16} />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            className="row"
                            onClick={() => editor(-1, true)}
                          >
                            添加导航
                            <Plus size={16} />
                          </button>
                        </>
                      )}
                      {tab === "数据" && (
                        <>
                          <button
                            className="row profile-row"
                            onClick={() => openBill({ page: "account" })}
                          >
                            <Avatar src={profile?.avatar} size={23} />
                            账户中心 · {profile?.alias || "游客"}
                            <ChevronRight size={16} />
                          </button>
                          <small>
                            {profile
                              ? syncState === "conflict"
                                ? "另一台设备已修改桌面。请选择要保留的版本。"
                                : syncState === "offline"
                                  ? "同步暂停，修改已缓存。请检查网络和备份大小。"
                                  : syncState === "storage"
                                    ? "本机存储已满，请导出备份。"
                                    : syncState === "pending"
                                      ? "同步中…"
                                      : "链接、分组和设置随账户同步。本地壁纸仅保存在本机。"
                              : "游客设置仅保存在此浏览器，登录后使用独立的账户桌面。"}
                          </small>
                          {syncState === "conflict" && (
                            <>
                              {[true, false].map((local) => (
                                <button
                                  className="row"
                                  key={String(local)}
                                  onClick={() =>
                                    ask({
                                      title: local
                                        ? "保留本机修改？"
                                        : "使用云端版本？",
                                      message: local
                                        ? "将覆盖云端配置。"
                                        : "将替换本机未同步的修改。",
                                      action: "确认",
                                      accept: () => resolveSync(local),
                                    })
                                  }
                                >
                                  {local ? "保留本机修改" : "使用云端版本"}
                                </button>
                              ))}
                            </>
                          )}
                          {profile ? (
                            <>
                              <button className="row" onClick={importGuest}>
                                从本机游客桌面导入
                              </button>
                              <button
                                className="row"
                                onClick={() => transfer(true)}
                              >
                                保存云端备份
                              </button>
                              <button
                                className="row"
                                onClick={() => transfer(false)}
                              >
                                恢复云端备份
                              </button>
                            </>
                          ) : (
                            <button
                              className="row"
                              onClick={() => openBill({ page: "account" })}
                            >
                              登录三块以同步桌面
                            </button>
                          )}
                          <a
                            className="row"
                            href={
                              "data:application/json;charset=utf-8," +
                              encodeURIComponent(JSON.stringify(d))
                            }
                            download="3kkk.json"
                          >
                            导出链接与设置
                          </a>
                          <label className="row">
                            导入备份
                            <input
                              type="file"
                              hidden
                              accept=".json"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                try {
                                  const next = readBackup(await f.text());
                                  ask({
                                    title: "导入备份？",
                                    message: "当前链接和设置将被覆盖。",
                                    action: "覆盖",
                                    accept: () => {
                                      save(next);
                                      notify("已导入备份");
                                    },
                                  });
                                } catch {
                                  notify("无效备份");
                                }
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <small>
                            备份不含本地壁纸。右键编辑链接，拖动图标排序。
                          </small>
                          <button
                            className="row danger"
                            onClick={() =>
                              ask({
                                title: "恢复默认设置？",
                                message:
                                  "保留快捷方式、分组和导航，重置其他偏好。",
                                action: "恢复",
                                accept: () =>
                                  save({
                                    ...defaults,
                                    groups: d.groups,
                                    nav: d.nav,
                                  }),
                              })
                            }
                          >
                            恢复默认设置
                          </button>
                        </>
                      )}
                      {tab === "关于" && (
                        <>
                          <b>三块 · 个人起始页</b>
                          <p>
                            把常用网站分组放进
                            Dock，打开浏览器就能看到日程、天气和即将到期的订阅。
                          </p>
                          <h3>快捷操作</h3>
                          <p>
                            按 / 或 Ctrl / ⌘ + K
                            搜索。拖动图标调整顺序，右键编辑快捷方式。
                          </p>
                          <h3>数据与账户</h3>
                          <p>
                            游客桌面保存在当前浏览器。登录三块后，快捷方式和偏好随账户同步，本地壁纸留在这台设备上。
                          </p>
                          <h3>小组件</h3>
                          <p>
                            天气数据来自{" "}
                            <a
                              href="https://open-meteo.com/"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open-Meteo
                            </a>
                            。在「工具」中启用三块订阅后，可将续费提醒显示在日历和
                            Dock 上。
                          </p>
                        </>
                      )}
                    </>
                  )}
                </div>
              </section>
            )}
          </div>
        </Suspense>
      )}
      {ui}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <ProgressiveGlass>
    <Root />
  </ProgressiveGlass>,
);
