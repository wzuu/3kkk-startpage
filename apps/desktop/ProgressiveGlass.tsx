import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import type { GlassTabsProps } from "../../packages/ui/liquid-glass/glass-tabs";

type Controls = typeof import("./glass");
const Glass = createContext<Controls | null>(null);

// First render native controls. If the optional effects fail to load the Dock
// still supports search, settings and group changes.
export function ProgressiveGlass({ children }: { children: ReactNode }) {
  const [controls, setControls] = useState<Controls | null>(null);
  useEffect(() => {
    let active = true;
    const start = () => {
      import("./glass")
        .then((module) => {
          if (active) setControls(module);
        })
        .catch(() => {
          /* Keep native controls when offline. */
        });
    };
    const timer = window.setTimeout(start, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  return <Glass.Provider value={controls}>{children}</Glass.Provider>;
}

// Avoid replacing a button under a pointer press or keyboard focus.
function useControls() {
  const controls = useContext(Glass);
  const [focused, setFocused] = useState(false);
  return {
    controls: focused ? null : controls,
    focus: { onFocus: () => setFocused(true), onBlur: () => setFocused(false) },
  };
}
type ButtonProps = Pick<
  ComponentProps<"button">,
  "className" | "type" | "children" | "aria-label"
> & {
  onClick?: () => void;
  material?: "tinted";
  tint?: number;
};
export function GlassButton(props: ButtonProps) {
  const { controls, focus } = useControls();
  if (controls) return <controls.GlassButton {...props} />;
  const { material, tint, className, ...native } = props;
  return (
    <button
      className={
        "inline-flex items-center justify-center rounded-full " +
        (className || "")
      }
      {...native}
      {...focus}
    />
  );
}
export function GlassTabs<T extends string>(props: GlassTabsProps<T>) {
  const { controls, focus } = useControls();
  if (controls) return <controls.GlassTabs {...props} />;
  return (
    <div
      className={"inline-flex gap-1 rounded-full " + (props.className || "")}
      role="group"
      aria-label={props["aria-label"]}
      {...focus}
    >
      {props.options.map((o) => (
        <button
          type="button"
          key={o.value}
          className={
            "rounded-full px-3 text-xs font-semibold whitespace-nowrap " +
            (props.value === o.value
              ? props.highlightClassName || "bg-white/30"
              : "")
          }
          aria-pressed={o.value === props.value}
          onClick={() => props.onValueChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
