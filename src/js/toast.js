/**
 * Показывает всплывающее уведомление.
 * @param {string} message — текст уведомления
 * @param {string} [type="success"] — тип уведомления ("success", "error", "info")
 */
export function showToast(message, type = "success") {
  const container =
    document.querySelector(".toast-container") || createToastContainer();

  // Создаем элемент тоста
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  // Даем браузеру отрисовать элемент (чтобы анимация сработала)
  requestAnimationFrame(() => {
    toast.classList.add("toast--visible");
  });

  // Удаляем через 2 секунды
  setTimeout(() => {
    toast.classList.remove("toast--visible");

    // Удаляем элемент из DOM после завершения анимации исчезновения
    toast.addEventListener(
      "transitionend",
      () => {
        toast.remove();
      },
      { once: true },
    );
  }, 2000);
}

/**
 * Создает контейнер для тостов, если его нет в DOM.
 */
function createToastContainer() {
  const container = document.createElement("div");
  container.className = "toast-container";
  document.body.appendChild(container);
  return container;
}
