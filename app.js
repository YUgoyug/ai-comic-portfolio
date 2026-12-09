const heroImage = document.querySelector("#hero-image");
const heroTitle = document.querySelector("#hero-title");
const heroName = document.querySelector("#hero-name");
const heroDescription = document.querySelector("#hero-description");
const heroNumber = document.querySelector("#hero-number");
const slides = document.querySelector("#slide-controls");
const filters = document.querySelector("#filters");
const grid = document.querySelector("#work-grid");
const dialog = document.querySelector("#work-dialog");
const media = dialog.querySelector(".dialog-media");
let selectedWork = 0;
let dialogTrigger;

function makeButton(className, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  return button;
}

function selectWork(index) {
  selectedWork = index;
  const work = works[index];
  heroImage.src = work.hero || work.cover;
  heroImage.style.objectPosition = work.position;
  heroTitle.textContent = work.title;
  heroName.textContent = work.name;
  heroDescription.textContent = work.tagline;
  heroNumber.textContent = [index + 1, works.length].map(value => String(value).padStart(2, "0")).join(" / ");
  Array.from(slides.children).forEach((button, current) => {
    button.setAttribute("aria-pressed", String(current === index));
  });
}

function openWork(work, trigger) {
  dialogTrigger = trigger;
  const visual = document.createElement(work.video ? "video" : "img");
  if (work.video) {
    visual.controls = true;
    visual.preload = "metadata";
    visual.poster = work.hero || work.cover;
    visual.src = work.video;
  } else {
    visual.src = work.hero || work.cover;
    visual.alt = work.title + "概念剧照";
  }
  visual.style.objectPosition = work.position;
  media.replaceChildren(visual);
  dialog.querySelector("#dialog-title").textContent = work.title;
  dialog.querySelector(".dialog-meta").textContent = work.name + " / " + work.genre;
  dialog.querySelector(".dialog-description").textContent = work.description;
  dialog.querySelector(".dialog-note").textContent = work.video ? "" : "概念样片 · 剧照预览";
  dialog.showModal();
}

function renderWorks(genre) {
  const visibleWorks = works.filter(work => genre === "全部" || work.genre === genre);
  grid.replaceChildren(...visibleWorks.map(work => {
    const item = document.createElement("article");
    item.className = "work";
    const button = makeButton("work-button", "");
    button.setAttribute("aria-label", "查看" + work.title);
    const picture = document.createElement("div");
    picture.className = "work-picture";
    const image = new Image();
    image.src = work.cover;
    image.alt = "";
    image.decoding = "async";
    image.style.objectPosition = work.position;
    const label = document.createElement("span");
    label.className = "genre";
    label.textContent = work.genre;
    picture.append(image, label);

    const info = document.createElement("div");
    info.className = "work-info";
    const title = document.createElement("h3");
    title.textContent = work.title;
    const name = document.createElement("p");
    name.className = "kicker muted";
    name.lang = "en";
    name.textContent = work.name;
    info.append(title, name);
    button.append(picture, info);
    button.addEventListener("click", () => openWork(work, button));
    item.append(button);
    return item;
  }));
}

works.forEach((work, index) => {
  const button = makeButton("slide", "");
  button.setAttribute("aria-label", "切换至" + work.title);
  button.addEventListener("click", () => selectWork(index));
  slides.append(button);
});

["全部", ...new Set(works.map(work => work.genre))].forEach(genre => {
  const button = makeButton("filter", genre);
  button.setAttribute("aria-pressed", String(genre === "全部"));
  button.addEventListener("click", () => {
    Array.from(filters.children).forEach(filter => {
      filter.setAttribute("aria-pressed", String(filter === button));
    });
    renderWorks(genre);
  });
  filters.append(button);
});

document.querySelector("#hero-open").addEventListener("click", event => {
  openWork(works[selectedWork], event.currentTarget);
});
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  media.replaceChildren();
  dialogTrigger?.focus();
});

selectWork(0);
renderWorks("全部");
