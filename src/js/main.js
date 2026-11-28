import "../scss/style.scss";
import "./theme";
import "./create-habit";
import "./add-habit-to-dom.js";

import { initExport } from "./export-habits.js";
import { initImport } from "./import-habits.js";
import { initHabitHeaderMenu } from "./habit-header-menu.js";

initExport();
initImport();
initHabitHeaderMenu();
