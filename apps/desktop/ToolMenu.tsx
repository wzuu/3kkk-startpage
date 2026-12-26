import { useState, useRef, useEffect } from "react";
import { ChevronDown, Settings } from "lucide-react";
export const launchAssets = () =>
  window.open("https://asset.3kkk.cn/", "_blank", "noopener,noreferrer");
export function AssetIcon() {
  return <img className="subscription-icon" src="/asset.svg" alt="" />;
}
const subscription = { name: "三块订阅" };
export function ToolIcon() {
  return <img className="subscription-icon" src="/bills.svg" alt="" />;
}
export function ToolMenu({
  launch,
  manage,
}: {
  launch: () => void;
  manage: () => void;
}) {
  const [open, set] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(e: globalThis.PointerEvent) {
      if (!menu.current?.contains(e.target as Node)) set(false);
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", keys);
    };
  }, [open]);
  return (
    <div className="toolmenu" ref={menu}>
      <button aria-expanded={open} onClick={() => set(!open)}>
        应用 <ChevronDown size={14} />
      </button>
      {open && (
        <div className="popup">
          <button
            onClick={() => {
              set(false);
              launch();
            }}
          >
            <ToolIcon />
            {subscription.name}
          </button>
          <button
            onClick={() => {
              set(false);
              launchAssets();
            }}
          >
            <AssetIcon />
            三块资产
          </button>
          <button
            onClick={() => {
              set(false);
              manage();
            }}
          >
            <Settings size={17} />
            管理应用
          </button>
        </div>
      )}
    </div>
  );
}
