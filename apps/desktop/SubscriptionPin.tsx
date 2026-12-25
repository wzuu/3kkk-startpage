import { useState, useEffect, useRef } from "react";
import type { Config, Patch } from "./data";
import type { Intent } from "../../packages/storage/subscriptions";
import { ToolIcon } from "./ToolMenu";
import { iso } from "../../packages/storage/subscriptions";
import {
  Bell,
  CalendarDays,
  Plus,
  PinOff,
  PanelTopOpen,
  LayoutGrid,
} from "lucide-react";

export function SubscriptionPin({
  d,
  patch,
  count,
  launch,
  open,
}: {
  d: Config;
  patch: Patch;
  count: number;
  launch: () => void;
  open: (intent: Intent) => void;
}) {
  const [menu, set] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) set(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  return (
    <div className="pin-box" ref={root}>
      <button
        style={{ width: d.size, height: d.size }}
        aria-label="三块订阅"
        aria-expanded={menu}
        className="tool-pin"
        onClick={() => {
          set(false);
          launch();
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          set(!menu);
        }}
      >
        <ToolIcon />
        {d.subsBadge && count > 0 && (
          <sup className="subs-count" aria-label={count + " 条待处理提醒"}>
            {count > 99 ? "99+" : count}
          </sup>
        )}
      </button>
      {menu && (
        <section className="popup pin-options" onClick={() => set(false)}>
          <button onClick={launch}>
            <PanelTopOpen />
            打开三块订阅
          </button>
          <button onClick={() => open({ page: "add" })}>
            <Plus />
            添加订阅
          </button>
          <button onClick={() => open({ page: "day", date: iso(new Date()) })}>
            <CalendarDays />
            今日账单
          </button>
          <button onClick={() => open({ page: "alerts" })}>
            <Bell />
            待处理提醒 · {count}
          </button>
          <hr />
          <button onClick={() => patch({ subsWidget: !d.subsWidget })}>
            <LayoutGrid />
            {d.subsWidget ? "隐藏" : "显示"}桌面摘要
          </button>
          <button onClick={() => patch({ subsBadge: !d.subsBadge })}>
            <Bell />
            {d.subsBadge ? "关闭" : "开启"}提醒角标
          </button>
          <button onClick={() => patch({ pinSubs: !d.pinSubs })}>
            <PinOff />
            {d.pinSubs ? "取消固定" : "固定到 Dock"}
          </button>
        </section>
      )}
    </div>
  );
}
