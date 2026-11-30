import { bundledContent, gameUrl, parseContentBase } from "./content-base.js";

const get = (id) => document.getElementById(id);
const input = get("source-url");
const status = get("status");
const rewards = get("rewards");
const files = get("files");
const gameLinks = [get("village"), get("night")];
let activeLoad;

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal, credentials: "omit", cache: "no-cache" });
  if (!response.ok) throw new Error(`${url.pathname} returned HTTP ${response.status}.`);
  return response.json();
}

function renderRewards(album, links, albumUrl) {
  const countriesById = new Map(links.items
    .filter((link) => link.category === album.category)
    .map((link) => [link.id, link.countries]));

  for (const item of album.items) {
    const card = element("article", "reward");
    const art = element("div", "reward-art");
    const icon = element("span", "reward-icon", item.icon);
    icon.setAttribute("aria-hidden", "true");
    art.append(icon);

    if (item.imagePath) {
      const image = new Image();
      image.alt = "";
      image.crossOrigin = "anonymous";
      image.addEventListener("load", () => art.replaceChildren(image), { once: true });
      image.src = new URL(item.imagePath, albumUrl).href;
    }

    const details = element("div", "reward-details");
    details.append(
      element("h3", "", item.name),
      element("p", "latin", item.scientificName),
      element("p", "fact", item.fact)
    );
    const countries = countriesById.get(item.id);
    if (countries?.length) details.append(element("p", "countries", countries.join(" · ")));
    card.append(art, details);
    rewards.append(card);
  }
}

function setGameLinks(base) {
  gameLinks[0].href = gameUrl("", base);
  gameLinks[1].href = gameUrl("night-shift", base);
}

async function loadContent(value) {
  activeLoad?.abort();
  const controller = new AbortController();
  activeLoad = controller;
  rewards.replaceChildren();
  files.replaceChildren();
  files.hidden = true;
  get("album-category").textContent = "";
  status.className = "";
  status.textContent = "Loading content…";

  try {
    const base = parseContentBase(value);
    input.value = base.href === bundledContent.href ? "" : base.href;
    const sources = ["scene/manifest.json", "animals/animals.json", "reward_country_links.json"]
      .map((path) => new URL(path, base));
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]);
    const [scene, album, links] = await Promise.all(sources.map((url) => fetchJson(url, signal)));
    if (controller.signal.aborted) return;
    if (!Array.isArray(scene.layers) || !Array.isArray(album.items) || !Array.isArray(links.items)) {
      throw new Error("The scene, album, or country mapping JSON has an unexpected format.");
    }

    renderRewards(album, links, sources[1]);
    get("album-category").textContent = album.title;
    for (const [index, label] of ["Scene manifest", "Animal rewards", "Country links"].entries()) {
      const link = element("a", "", label);
      link.href = sources[index].href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const listItem = document.createElement("li");
      listItem.append(link);
      files.append(listItem);
    }
    files.hidden = false;
    setGameLinks(base);

    const page = new URL(location.href);
    if (base.href === bundledContent.href) page.searchParams.delete("content");
    else page.searchParams.set("content", base.href);
    history.replaceState(null, "", page);
    status.textContent = `Loaded ${scene.layers.length} scene layers and ${album.items.length} reward cards from ${base.host}.`;
  } catch (error) {
    if (controller.signal.aborted) return;
    status.className = "error";
    const message = error instanceof TypeError
      ? "Check the folder URL and whether its host allows cross-origin requests (CORS)."
      : error.message;
    status.textContent = message;
  }
}

get("source-form").addEventListener("submit", (event) => {
  event.preventDefault();
  void loadContent(input.value);
});
get("use-bundled").addEventListener("click", () => {
  input.value = "";
  void loadContent("");
});
void loadContent(new URL(location.href).searchParams.get("content"));
