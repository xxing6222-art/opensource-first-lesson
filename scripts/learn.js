const copyButton = document.querySelector("#copy-feedback");
const template = document.querySelector("#feedback-template");
const copyStatus = document.querySelector("#copy-status");
const header = document.querySelector(".learn-header");
const root = document.documentElement;
const chapterLinks = [...document.querySelectorAll(".chapter-nav a")];
const chapters = chapterLinks.map(link => document.querySelector(link.hash));
const toc = document.querySelector("#lesson-toc");
const tocOpen = document.querySelector("#toc-open");
tocOpen.addEventListener("click", () => {
  updateReadingPosition();
  toc.showModal();
  chapterLinks[activeChapter]?.scrollIntoView({ block: "nearest" });
});

toc.addEventListener("click", event => {
  if (event.target === toc && event.clientX > toc.getBoundingClientRect().right) {
    toc.close();
    return;
  }
  const link = event.target.closest(".chapter-nav a");
  if (!link) return;
  const target = document.querySelector(link.hash);
  if (target.matches("details")) target.open = true;
  target.tabIndex = -1;
  toc.close();
  target.focus({ preventScroll: true });
});
const scanFigure = document.querySelector(".scan-figure");
let activeChapter = -1;
let updateQueued = false;

function updateReadingPosition() {
  updateQueued = false;
  const scrollRange = root.scrollHeight - innerHeight;
  const progress = scrollRange > 0 ? Math.min(1, Math.max(0, scrollY / scrollRange)) : 1;
  const readingLine = Math.max(0, header.getBoundingClientRect().bottom) + 32;
  let current = 0;

  chapters.forEach((chapter, index) => {
    if (chapter.getBoundingClientRect().top <= readingLine) current = index;
  });

  root.style.setProperty("--reading-progress", progress);
  if (current !== activeChapter) {
    chapterLinks[activeChapter]?.removeAttribute("aria-current");
    chapterLinks[current].setAttribute("aria-current", "location");
    activeChapter = current;
  }
}

function queueReadingUpdate() {
  if (updateQueued) return;
  updateQueued = true;
  requestAnimationFrame(updateReadingPosition);
}

new ResizeObserver(() => {
  root.style.setProperty("--learn-header-height", `${header.offsetHeight}px`);
  queueReadingUpdate();
}).observe(header);
window.addEventListener("scroll", queueReadingUpdate, { passive: true });
window.addEventListener("resize", queueReadingUpdate);
document.addEventListener("toggle", queueReadingUpdate, { capture: true });
updateReadingPosition();

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sectionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    sectionObserver.unobserve(entry.target);
    if (reducedMotion.matches) continue;
    entry.target.animate(
      [{ transform: "translateY(7px)" }, { transform: "translateY(0)" }],
      { duration: 180, easing: "ease-out" }
    );
  }
}, { rootMargin: "0px 0px -48px" });

document.querySelectorAll(".slide h2").forEach(heading => sectionObserver.observe(heading));

const scanToggle = document.querySelector("#scan-toggle");
document.querySelector("#scan-demo").hidden = false;
scanToggle.addEventListener("click", () => {
  const recognized = scanToggle.getAttribute("aria-pressed") === "false";
  scanToggle.setAttribute("aria-pressed", String(recognized));
  scanFigure.classList.toggle("is-recognized", recognized);
  document.querySelector("#scan-result").textContent = recognized
    ? "识别成功 · 读出网址 https://example.org/menu。开源组件可以参与这一步。"
    : "已重置，可以再次识别。";
});

const calendar = document.querySelector("#calendar-lab");
const calendarButtons = [...calendar.querySelectorAll("[data-calendar]")];
const calendarPanels = calendar.querySelectorAll("[data-calendar-panel]");
const calendarFilter = document.querySelector("#calendar-filter");
calendar.hidden = false;
document.querySelector("#rights-summary").hidden = true;
calendarButtons.forEach(button => {
  button.addEventListener("click", () => {
    const mode = button.dataset.calendar;
    calendarButtons.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    calendarPanels.forEach(panel => { panel.hidden = panel.dataset.calendarPanel !== mode; });
    calendarFilter.hidden = mode !== "edit";
    queueReadingUpdate();
  });
});
document.querySelector("#this-week").addEventListener("change", event => {
  document.querySelector("#next-week-event").hidden = event.target.checked;
});

const feedbackFields = document.querySelector("#feedback-fields");
const actual = document.querySelector("#feedback-actual");
const expected = document.querySelector("#feedback-expected");
feedbackFields.hidden = false;
function updateDraft() {
  template.textContent = `实际看到的：${actual.value.trim()}\n希望看到的：${expected.value.trim()}`;
  copyStatus.textContent = "";
}
feedbackFields.addEventListener("input", updateDraft);
updateDraft();

if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(template.innerText.trim());
      copyStatus.textContent = "已复制反馈草稿。";
    } catch {
      copyStatus.textContent = "无法自动复制，可以选中上方文字手动复制。";
    }
  });
}
