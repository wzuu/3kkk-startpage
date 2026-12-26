import "./brands/fonts.css";
import { appearance } from "./brands";
import type { Link } from "./data";

export function ShortcutIcon({ link, size }: { link: Link; size: number }) {
  const { icon, glyph, color } = appearance(link);
  return (
    <span
      className="shortcut-face"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        backgroundColor: color || "#fff",
        fontSize: size * 0.54,
      }}
    >
      {link.image || icon ? (
        <img
          alt=""
          draggable={false}
          src={link.image || "./icons/" + icon + ".svg"}
          style={{
            width: link.image ? "100%" : "67%",
            height: link.image ? "100%" : "67%",
            borderRadius: link.image ? "inherit" : 0,
            objectFit: "contain",
          }}
          className={
            icon &&
            ["github-icon", "openai-icon", "bilibili", "zhihu"].includes(icon)
              ? "invert"
              : ""
          }
        />
      ) : glyph ? (
        <span
          style={{
            fontFamily: "SubsBrands",
            fontWeight: 400,
            color: color === "#FFFFFF" ? "#191919" : "#fff",
          }}
        >
          {glyph}
        </span>
      ) : (
        Array.from(link.title.trim())[0]?.toUpperCase() || "+"
      )}
    </span>
  );
}
