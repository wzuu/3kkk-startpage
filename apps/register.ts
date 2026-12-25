if (
  import.meta.env.PROD &&
  ["/", "/index.html"].includes(location.pathname) &&
  "serviceWorker" in navigator
) {
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((r) =>
      window.addEventListener("online", () => r?.update().catch(() => {})),
    )
    .catch(() => {});
}
