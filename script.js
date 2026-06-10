const targetAmount = 170000;
const personalTarget = 140000;
const startDate = new Date(2026, 5, 10);
const endDate = new Date(2026, 6, 4);
const dayMs = 24 * 60 * 60 * 1000;
const totalDays = Math.round((endDate - startDate) / dayMs) + 1;
const storageKey = "july-earning-tracker";

const amountInput = document.querySelector("#currentAmount");
const progressBar = document.querySelector("#progressBar");
const progressRing = document.querySelector("#progressRing");
const progressPercent = document.querySelector("#progressPercent");
const remainingAmount = document.querySelector("#remainingAmount");
const newDailyNeed = document.querySelector("#newDailyNeed");
const daysLeft = document.querySelector("#daysLeft");
const ticks = document.querySelector("#ticks");
const resetTicks = document.querySelector("#resetTicks");

const formatter = new Intl.NumberFormat("en-US");
const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric"
});

function money(value) {
  return `${formatter.format(Math.max(0, Math.ceil(value)))} Ks`;
}

function getSavedState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

function setSavedState(nextState) {
  localStorage.setItem(storageKey, JSON.stringify(nextState));
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createDates() {
  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    return date;
  });
}

function updateProgress() {
  const current = Number(amountInput.value || 0);
  const progress = Math.min(current / targetAmount, 1);
  const remaining = Math.max(targetAmount - current, 0);
  const checkedCount = ticks.querySelectorAll("input:checked").length;
  const daysRemaining = Math.max(totalDays - checkedCount, 1);
  const daily = Math.ceil(Math.max(personalTarget - current, 0) / daysRemaining);
  const degrees = Math.round(progress * 360);

  progressBar.style.width = `${progress * 100}%`;
  progressRing.style.background = `conic-gradient(var(--teal) ${degrees}deg, rgba(255, 255, 255, 0.12) ${degrees}deg)`;
  progressPercent.textContent = `${Math.round(progress * 100)}%`;
  remainingAmount.textContent = money(remaining);
  newDailyNeed.textContent = money(daily);
  daysLeft.textContent = daysRemaining;

  const saved = getSavedState();
  setSavedState({
    ...saved,
    amount: current,
    checked: Array.from(ticks.querySelectorAll("input:checked")).map((input) => input.value)
  });
}

function renderTicks() {
  const saved = getSavedState();
  const checked = new Set(saved.checked || []);
  const dates = createDates();

  ticks.innerHTML = "";

  dates.forEach((date, index) => {
    const key = getDateKey(date);
    const isMonday = date.getDay() === 1;
    const label = document.createElement("label");
    label.className = `tick${isMonday ? " monday" : ""}`;

    label.innerHTML = `
      <input type="checkbox" value="${key}" ${checked.has(key) ? "checked" : ""}>
      <span class="tick-text">
        <strong>Day ${index + 1}</strong>
        <span>${shortDate.format(date)}${isMonday ? " +10,000 Ks" : ""}</span>
      </span>
    `;

    ticks.appendChild(label);
  });
}

function init() {
  const saved = getSavedState();
  amountInput.value = saved.amount || "";
  renderTicks();
  updateProgress();

  amountInput.addEventListener("input", updateProgress);
  ticks.addEventListener("change", updateProgress);
  resetTicks.addEventListener("click", () => {
    const savedState = getSavedState();
    setSavedState({ ...savedState, checked: [] });
    renderTicks();
    updateProgress();
  });
}

init();
