import { useSyncExternalStore } from "react";

// Account for scaled desktop displays and portrait windows using cover.
const large = matchMedia(
  "(min-width: 1921px), (min-height: 1081px), (min-resolution: 1.5dppx)",
);
const listen = (fn: () => void) => {
  large.addEventListener("change", fn);
  return () => large.removeEventListener("change", fn);
};
export function useLandscape() {
  const high = useSyncExternalStore(listen, () => large.matches);
  return high && import.meta.env.PROD
    ? "url(./blue-hd.webp)"
    : "url(./blue.webp)";
}
