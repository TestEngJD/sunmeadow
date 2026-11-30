export const bundledContent = new URL("./content/", import.meta.url);

export function parseContentBase(value) {
  const input = value?.trim();
  if (!input) return new URL(bundledContent);

  let url;
  try {
    url = new URL(input);
  } catch {
    throw new Error("Enter the full URL of the content folder.");
  }

  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(url.protocol === "http:" && loopback))
      || url.username || url.password || url.search || url.hash) {
    throw new Error("Use an HTTPS folder URL with no login, query, or fragment.");
  }

  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

export function selectedContent() {
  return parseContentBase(new URL(location.href).searchParams.get("content"));
}

export function sceneAsset(filename) {
  return new URL("scene/" + filename, selectedContent()).href;
}

export function gameUrl(level, content = selectedContent()) {
  const url = new URL("./game/", import.meta.url);
  if (level) url.searchParams.set("level", level);
  if (content.href !== bundledContent.href) url.searchParams.set("content", content.href);
  return url.href;
}
