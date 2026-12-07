/**
 * Преобразует данные из HabitKit в формат нашего приложения.
 * @param {Object} rawData — JSON из файла HabitKit
 * @returns {{ habits: Array, marks: Array } | null}
 */
export function adaptHabitKitData(rawData) {
  if (!rawData || !Array.isArray(rawData.habits)) return null;

  const habits = [];
  const marksByDate = new Map(); // date -> Set<number> (чтобы убрать дубликаты)

  // 1. Фильтруем привычки и создаем для них новые ID
  const activeHabits = rawData.habits.filter((h) => !h.archived);

  // Словарь: старый string ID -> новый числовой ID
  const idMap = new Map();

  activeHabits.forEach((h, index) => {
    const newId = index + 1; // Новые ID: 1, 2, 3...
    idMap.set(h.id, newId);

    habits.push({
      id: newId,
      name: h.name || "Без названия",
      description: h.description || "",
      createdAt: h.createdAt ? new Date(h.createdAt).getTime() : Date.now(),
    });
  });

  // 2. Обрабатываем выполнения
  const completions = rawData.completions || [];

  completions.forEach((c) => {
    // Пропускаем нулевые отметки (невыполненные) и мульти-отметки
    if (!c.amountOfCompletions || c.amountOfCompletions === 0) return;

    const newHabitId = idMap.get(c.habitId);

    // Если привычка была в архиве (её нет в idMap), пропускаем её отметки
    if (!newHabitId) return;

    // Берем дату. Поскольку часовой пояс не меняется, просто обрезаем время
    // "2024-03-12T11:14:05.155305Z" -> "2024-03-12"
    const dateStr = c.date.slice(0, 10);

    if (!marksByDate.has(dateStr)) {
      marksByDate.set(dateStr, new Set());
    }
    marksByDate.get(dateStr).add(newHabitId);
  });

  // 3. Превращаем Map в массив для нашей базы
  const marks = [];
  marksByDate.forEach((habitIdSet, date) => {
    if (habitIdSet.size > 0) {
      marks.push({
        date: date,
        habitIds: Array.from(habitIdSet),
      });
    }
  });

  return { habits, marks };
}
