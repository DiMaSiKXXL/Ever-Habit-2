import "@/scss/style.scss";
import "@/js/shared/ui/theme.js";
import "@/js/features/create-habit/create-habit.js";
import "@/js/entities/habit/ui/add-habit-to-dom.js";

import { initExport } from "@/js/features/export-habits/export-habits.js";
import { initImport } from "@/js/features/import-habits/import-habits.js";
import { initHabitHeaderMenu } from "@/js/entities/habit/ui/habit-header-menu.js";
import { initDelete } from "@/js/entities/habit/api/delete-habit.js";
import { initMark } from "@/js/entities/mark/ui/mark-habit.js";
import { initHabitArrows } from "@/js/features/habit-view/habit-arrows.js";
import { initMonthPicker } from "@/js/features/habit-view/month-picker.js";
import { initColorPicker } from "@/js/features/habit-view/color-picker.js";

initExport();
initImport();
initHabitHeaderMenu();
initDelete();
initMark();
initHabitArrows();
initMonthPicker();
initColorPicker();
