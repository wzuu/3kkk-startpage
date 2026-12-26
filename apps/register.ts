// Keep service-worker installation (including offline assets) off the initial
// loading path. Existing workers can serve cached content before registration.
if (
  import.meta.env.PROD &&
  ["/", "/index.html"].includes(location.pathname) &&
  "serviceWorker" in navigator
) {
  const register = () => {
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((r) =>
        window.addEventListener("online", () => r.update().catch(() => {})),
      )
      .catch(() => {});
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
