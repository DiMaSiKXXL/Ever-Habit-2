import { openDB, MARKS_STORE_NAME } from "@/js/shared/db/db.js";

/**
 * Локальная дата в формате yyyy-mm-dd.
 * Не используем toISOString(), потому что он даёт UTC:
 * в РФ после полуночи это был бы вчерашний день.
 * @param {Date} [d]
 * @returns {string}
 */
export function formatDate(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Читает запись за конкретный день.
 * @param {string} date yyyy-mm-dd
 * @returns {Promise<{date:string, habitIds:number[]} | undefined>}
 */
export function getMarksForDate(date) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MARKS_STORE_NAME, "readonly");
      const store = tx.objectStore(MARKS_STORE_NAME);
      const request = store.get(date);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  });
}

/**
 * Ставит/снимает отметку привычки за сегодня.
 * Если id уже есть в массиве — убирает, если нет — добавляет.
 * @param {number} habitId
 * @param {string} [date] по умолчанию — сегодня
 * @returns {Promise<{date:string, habitIds:number[], marked:boolean}>}
 */
export async function toggleMark(habitId, date = formatDate()) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(MARKS_STORE_NAME, "readwrite");
    const store = tx.objectStore(MARKS_STORE_NAME);
    const getReq = store.get(date);

    getReq.onsuccess = () => {
      const existing = getReq.result || { date, habitIds: [] };
      const habitIds = Array.isArray(existing.habitIds)
        ? existing.habitIds.slice()
        : [];

      const idx = habitIds.indexOf(habitId);
      let marked;
      if (idx === -1) {
        habitIds.push(habitId);
        marked = true;
      } else {
        habitIds.splice(idx, 1);
        marked = false;
      }

      const putReq = store.put({ date, habitIds });
      putReq.onsuccess = () => resolve({ date, habitIds, marked });
      putReq.onerror = () => reject(putReq.error);
    };

    getReq.onerror = () => reject(getReq.error);
    tx.oncomplete = () => db.close();
  });
}

/**
 * Возвращает Set id привычек, отмеченных за сегодня.
 * Удобно для подсветки кнопок при загрузке страницы.
 * @returns {Promise<Set<number>>}
 */
export async function getTodayMarkedIds() {
  const rec = await getMarksForDate(formatDate());
  return new Set(rec?.habitIds ?? []);
}

/**
 * Номер дня месяца для сегодняшней даты (1..31).
 * @returns {number}
 */
export function getTodayDayNumber() {
  return new Date().getDate();
}

/**
 * Читает все записи об отметках.
 * @returns {Promise<Array<{date:string, habitIds:number[]}>>}
 */
export function getAllMarks() {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MARKS_STORE_NAME, "readonly");
      const store = tx.objectStore(MARKS_STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  });
}
