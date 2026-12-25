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
  MountainSnow,
  ChevronRight,
} from "lucide-react";
import { GlassButton } from "./components/liquid-glass/glass-button";
import { GlassTabs } from "./components/liquid-glass/glass-tabs";
const GlassSearch = lazy(() =>
  import("./components/liquid-glass/glass-search").then((m) => ({
    default: m.GlassSearch,
  })),
);
const Switch = lazy(() => import("./components/liquid-glass/controls/Switch"));
const RangeSlider = lazy(
  () => import("./components/liquid-glass/controls/RangeSlider"),
);
import { defaults, engines, address, readBackup, type Link } from "./data";
import "./style.css";

const key = "3kkk.v1";
function Clock() {
  const [now, time] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => time(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <time>
      {now.getMonth() + 1}月{now.getDate()}日　周
      {"日一二三四五六"[now.getDay()]}　{now.toTimeString().slice(0, 5)}
    </time>
  );
}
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
      title={title}
      onClick={click}
      tint={0.14}
    >
      {children}
    </GlassButton>
  );
}
function Finder({
  links,
  engine,
  open,
}: {
  links: Link[];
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
    [links, engine],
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
          open(
            layer.value === "local"
              ? links[Number(item.value)].url
              : item.value,
          )
        }
      />
    </section>
  );
}
function App() {
  const [d, save] = useState(() => {
    try {
      return readBackup(localStorage.getItem(key) || "");
    } catch {
      return defaults;
    }
  });
  const [panel, show] = useState("");
  const [edit, setEdit] = useState({ nav: false, index: -1, back: "" });
  const [photo, setPhoto] = useState("");
  const [iconData, setIconData] = useState<string>();
  const [error, warn] = useState("");
  const group = d.groups[d.active];
  const patch = (changes: Partial<typeof d>) => save({ ...d, ...changes });
  const groups = structuredClone(d.groups);
  const nav = d.nav.slice();
  const list = edit.nav ? nav : groups[d.active].links;
  function editor(index = -1, nav = false) {
    setIconData(undefined);
    setEdit({ index, nav, back: panel });
    warn("");
    show("编辑");
  }
  function close() {
    show(panel === "编辑" ? edit.back : "");
    warn("");
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(d));
    } catch {
      alert("无法保存，请检查浏览器存储空间");
    }
  }, [d]);
  useEffect(() => {
    let src = "";
    get<Blob>("wallpaper")
      .then((file) => {
        if (file) setPhoto((src = URL.createObjectURL(file)));
      })
      .catch(() => {});
    return () => URL.revokeObjectURL(src);
  }, []);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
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
    山湖: "url(./blue.webp)",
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
        <strong>
          <MountainSnow size={27} strokeWidth={2.3} />
          3KKK
        </strong>
        {d.showNav && (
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
        <aside>
          <Circle
            title={d.night ? "日间模式" : "夜间模式"}
            click={() => patch({ night: !d.night })}
          >
            {d.night ? <Sun /> : <Moon />}
          </Circle>
          <Circle title="搜索" click={() => show("搜索")}>
            <Search />
          </Circle>
          {d.clock && <Clock />}
        </aside>
      </header>
      <footer inert={!!panel}>
        <Circle title="壁纸" click={() => show("壁纸")}>
          <Image />
        </Circle>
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
          <div className="dock">
            <div className="links" key={d.active}>
              {group.links.map((l, i) => (
                <a
                  href={l.url}
                  key={i}
                  aria-label={l.title}
                  title={l.title}
                  rel="noreferrer"
                  target={target}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    editor(i);
                  }}
                  onDragStart={(e) =>
                    e.dataTransfer.setData("application/x-shortcut", String(i))
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = e.dataTransfer.getData(
                      "application/x-shortcut",
                    );
                    if (from === "") return;
                    const items = groups[d.active].links;
                    items.splice(i, 0, ...items.splice(Number(from), 1));
                    patch({ groups });
                  }}
                  style={{
                    backgroundColor: l.color || "#fff",
                    width: d.size,
                    height: d.size,
                  }}
                >
                  {l.image ? (
                    <img
                      draggable={false}
                      alt=""
                      src={l.image}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "inherit",
                      }}
                    />
                  ) : l.icon ? (
                    <img
                      draggable={false}
                      src={"./icons/" + l.icon + ".svg"}
                      className={
                        [
                          "github-icon",
                          "openai-icon",
                          "bilibili",
                          "zhihu",
                        ].includes(l.icon)
                          ? "invert"
                          : ""
                      }
                    />
                  ) : (
                    l.title[0].toUpperCase()
                  )}
                </a>
              ))}
            </div>
            <Circle title="添加快捷方式" click={() => editor()}>
              <Plus />
            </Circle>
          </div>
        </section>
        <Circle title="设置" click={() => show("设置")}>
          <Settings />
        </Circle>
      </footer>
      {panel && (
        <Suspense fallback={null}>
          <div
            className={
              "overlay " + (panel === "设置" || panel === "壁纸" ? "side" : "")
            }
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            {panel === "搜索" ? (
              <Finder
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
                <h2>
                  {name}
                  <button aria-label="关闭" onClick={close}>
                    <X />
                  </button>
                </h2>
                {panel === "编辑" && (
                  <form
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
                      if (iconData !== undefined) link.image = iconData;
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
                        defaultValue={list[edit.index]?.title}
                      />
                    </label>
                    <label>
                      网址
                      <input
                        name="url"
                        required
                        placeholder="https://example.com"
                        defaultValue={list[edit.index]?.url}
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
                      <div className="row">
                        <label className="cursor-pointer">
                          {iconData ? "已选择图标 · 更换" : "上传自定义图标"}
                          <input
                            hidden
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const image = await createImageBitmap(file);
                                const canvas = document.createElement("canvas");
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
                          <button type="button" onClick={() => setIconData("")}>
                            恢复默认图标
                          </button>
                        )}
                      </div>
                    )}
                    <p>{error}</p>
                    <div className="actions">
                      {edit.index >= 0 && (
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            if (confirm("删除该链接？")) {
                              list.splice(edit.index, 1);
                              patch({ groups, nav });
                              close();
                            }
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
                {panel === "壁纸" && (
                  <>
                    <div className="samples">
                      {Object.entries(walls).map(([title, backgroundImage]) => (
                        <button
                          key={title}
                          aria-pressed={title === d.wall}
                          style={{ backgroundImage }}
                          onClick={() => patch({ wall: title })}
                        >
                          {title}
                        </button>
                      ))}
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
                            await set("wallpaper", file);
                            URL.revokeObjectURL(photo);
                            setPhoto(URL.createObjectURL(file));
                            patch({ wall: "本地图片" });
                          } catch {
                            alert("无法保存图片");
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
                    <h3>外观与行为</h3>
                    {(
                      [
                        ["night", "夜间模式"],
                        ["clock", "显示日期时间"],
                        ["showNav", "显示顶部导航"],
                        ["newTab", "在新标签页打开"],
                      ] as const
                    ).map(([k, title]) => (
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
                    <div className="spacer" />
                    <RangeSlider
                      label="图标大小（px）"
                      min={36}
                      max={68}
                      value={d.size}
                      onChange={(size) => patch({ size })}
                    />
                    <h3>快捷分组</h3>
                    {groups.map((g, i) => (
                      <div className="row" key={i}>
                        <button
                          onClick={() => {
                            const n = prompt("分组名称", g.name)?.trim();
                            if (n) {
                              g.name = n.slice(0, 10);
                              patch({ groups });
                            }
                          }}
                        >
                          {g.name} · {g.links.length}
                        </button>
                        {groups.length > 1 && (
                          <button
                            aria-label={"删除" + g.name}
                            onClick={() => {
                              if (
                                confirm("删除分组并将链接移到首个剩余分组？")
                              ) {
                                groups.splice(i, 1);
                                groups[0].links.push(...g.links);
                                patch({ groups, active: 0 });
                              }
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
                        const n = prompt("新分组名称")?.trim();
                        if (n)
                          patch({
                            groups: [
                              ...groups,
                              { name: n.slice(0, 10), links: [] },
                            ],
                            active: groups.length,
                          });
                      }}
                    >
                      添加分组
                      <Plus size={16} />
                    </button>
                    <h3>顶部导航</h3>
                    {nav.map((l, i) => (
                      <button
                        className="row"
                        key={i}
                        onClick={() => editor(i, true)}
                      >
                        {l.title}
                        <ChevronRight size={16} />
                      </button>
                    ))}
                    <button className="row" onClick={() => editor(-1, true)}>
                      添加导航
                      <Plus size={16} />
                    </button>
                    <h3>本地数据</h3>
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
                            if (confirm("覆盖当前链接与设置？")) save(next);
                          } catch {
                            alert("无效备份");
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <small>
                      备份不含本地壁纸。右键编辑链接，拖动图标排序。
                    </small>
                  </>
                )}
              </section>
            )}
          </div>
        </Suspense>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
