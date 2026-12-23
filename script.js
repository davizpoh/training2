// ---------- Light and dark theme ----------

const themeButton = document.querySelector("#theme-toggle");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent =
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
}

// The browser can block saved settings, so the site must work without them.
function loadTheme() {
  try {
    return localStorage.getItem("theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Not saved: the choice lasts until the page is reloaded.
  }
}

themeButton.addEventListener("click", () => {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  saveTheme(theme);
});

setTheme(loadTheme());
themeButton.hidden = false;

// ---------- Switching between lessons ----------
// The end of the web address (such as #lesson-3) says which lesson to show.
// This makes the browser's Back button and links to a lesson work.

const lessons = [...document.querySelectorAll(".lesson")];
const lessonLinks = document.querySelectorAll("nav a");
const previousButton = document.querySelector("#previous");
const nextButton = document.querySelector("#next");
const courseTitle = document.title;
let current = 0;

function showLesson(index) {
  current = index;
  lessons.forEach((lesson, i) => {
    lesson.hidden = i !== index;
  });
  lessonLinks.forEach((link, i) => {
    if (i === index) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  previousButton.hidden = index === 0;
  nextButton.hidden = index === lessons.length - 1;

  const heading = lessons[index].querySelector("h2");
  document.title = `${heading.textContent} | ${courseTitle}`;
}

function lessonFromAddress() {
  return lessons.findIndex((lesson) => `#${lesson.id}` === location.hash);
}

function goToLesson(index) {
  location.hash = lessons[index].id;
}

window.addEventListener("hashchange", () => {
  // No lesson in the address means the start of the course.
  const index = location.hash === "" ? 0 : lessonFromAddress();
  if (index === -1) return;
  showLesson(index);
  lessons[index].scrollIntoView();
  // Moving focus tells screen readers (software that reads pages aloud)
  // that the lesson has changed.
  lessons[index].querySelector("h2").focus({ preventScroll: true });
});

previousButton.addEventListener("click", () => goToLesson(current - 1));
nextButton.addEventListener("click", () => goToLesson(current + 1));

showLesson(Math.max(lessonFromAddress(), 0));
document.querySelector(".lesson-buttons").hidden = false;

// ---------- Quizzes ----------

document.querySelectorAll(".question").forEach((question) => {
  const feedback = question.querySelector(".feedback");
  const explanation = question.querySelector(".explanation");

  question.addEventListener("submit", (event) => {
    event.preventDefault();
    const chosen = new FormData(question).get("answer");
    const isCorrect = chosen === question.dataset.answer;
    feedback.textContent = isCorrect ? "Correct!" : "Not quite. Try again.";
    feedback.classList.toggle("correct", isCorrect);
    feedback.classList.toggle("incorrect", !isCorrect);
    explanation.hidden = !isCorrect;
  });

  // Clear old feedback when a different answer is picked.
  question.addEventListener("change", () => {
    feedback.textContent = "";
    explanation.hidden = true;
  });
});
