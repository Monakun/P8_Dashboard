// Global змінні для збереження даних та поточного режиму
let activitiesData = [];
let currentTimeframe = "weekly"; // стандартний режим

// Чекаємо завантаження DOM, потім завантажуємо JSON
document.addEventListener("DOMContentLoaded", () => {
  const cardsContainer = document.getElementById("cards-container");
  const timeButtons = document.querySelectorAll(".time-btn");

  // Завантажуємо дані з data.json
  fetch("data.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Не вдалося завантажити data.json");
      }
      return response.json();
    })
    .then((data) => {
      activitiesData = data;
      renderCards(cardsContainer, currentTimeframe);
    })
    .catch((error) => {
      console.error(error);
      cardsContainer.innerHTML =
        '<p class="error">Помилка завантаження даних. Перевірте шлях до data.json (і що це валідний JSON).</p>';
    });

  // Слухачі на кнопки Daily / Weekly
  timeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const timeframe = btn.dataset.timeframe;
      if (timeframe === currentTimeframe) return;

      currentTimeframe = timeframe;

      // оновлюємо активну кнопку
      timeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // перемальовуємо картки
      renderCards(cardsContainer, currentTimeframe);
    });
  });
});

/**
 * Створює HTML для однієї картки активності
 * @param {Object} activity - один обʼєкт з data.json
 * @param {string} timeframe - 'daily' або 'weekly'
 * @returns {HTMLElement}
 */
function createActivityCard(activity, timeframe) {
  const wrapper = document.createElement("article");
  wrapper.className = "activity-card";

  // data-атрибут для кольору фону через CSS
  const slug = activity.title.toLowerCase().replace(" ", "-");
  wrapper.dataset.activity = slug;

  const bg = document.createElement("div");
  bg.className = "activity-card__bg";

  const content = document.createElement("div");
  content.className = "activity-card__content";

  const header = document.createElement("div");
  header.className = "activity-card__header";

  const title = document.createElement("h2");
  title.className = "activity-card__title";
  title.textContent = activity.title;

  const options = document.createElement("span");
  options.className = "activity-card__options";
  options.textContent = "•••";

  header.appendChild(title);
  header.appendChild(options);

  const time = document.createElement("p");
  time.className = "activity-card__time";
  const currentHours = activity.timeframes[timeframe].current;
  time.textContent = `${currentHours}hrs`;

  const previous = document.createElement("p");
  previous.className = "activity-card__previous";

  let label;
  if (timeframe === "daily") {
    label = "Yesterday";
  } else if (timeframe === "weekly") {
    label = "Last Week";
  } else {
    label = "Last Period";
  }

  const previousHours = activity.timeframes[timeframe].previous;
  previous.textContent = `${label} - ${previousHours}hrs`;

  content.appendChild(header);
  content.appendChild(time);
  content.appendChild(previous);

  wrapper.appendChild(bg);
  wrapper.appendChild(content);

  return wrapper;
}

/**
 * Очищує контейнер і додає всі картки згідно вибраного періоду
 * @param {HTMLElement} container
 * @param {string} timeframe
 */
function renderCards(container, timeframe) {
  if (!Array.isArray(activitiesData) || activitiesData.length === 0) {
    container.innerHTML = '<p class="error">Немає даних для відображення.</p>';
    return;
  }

  // очищуємо попередній вміст
  container.innerHTML = "";

  activitiesData.forEach((activity) => {
    // перевірка, щоб уникнути помилок, якщо в JSON немає потрібного періоду
    if (!activity.timeframes || !activity.timeframes[timeframe]) return;

    const card = createActivityCard(activity, timeframe);
    container.appendChild(card);
  });
}
