const CREATED_KEY = 'taskflow_created_tasks';
const EDITS_KEY = 'taskflow_edited_tasks';
const DELETED_KEY = 'taskflow_deleted_ids';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ----- Created tasks (tasks you added yourself) -----
export function getCreatedTasks() {
  return readJSON(CREATED_KEY, []);
}

export function saveCreatedTask(task) {
  const tasks = getCreatedTasks();
  tasks.unshift(task);
  writeJSON(CREATED_KEY, tasks);
}

export function removeCreatedTask(id) {
  const tasks = getCreatedTasks().filter((t) => t.id !== id);
  writeJSON(CREATED_KEY, tasks);
}

// ----- Edits (changes made to ANY task, including original API ones) -----
export function getEdits() {
  return readJSON(EDITS_KEY, {}); // { [id]: { todo, completed } }
}

export function saveEdit(id, updates) {
  const edits = getEdits();
  edits[id] = { ...edits[id], ...updates };
  writeJSON(EDITS_KEY, edits);
}

export function removeEdit(id) {
  const edits = getEdits();
  delete edits[id];
  writeJSON(EDITS_KEY, edits);
}

// ----- Deleted IDs (tasks removed, including original API ones) -----
export function getDeletedIds() {
  return readJSON(DELETED_KEY, []);
}

export function markAsDeleted(id) {
  const ids = getDeletedIds();
  if (!ids.includes(id)) {
    ids.push(id);
    writeJSON(DELETED_KEY, ids);
  }
  removeCreatedTask(id);
  removeEdit(id);
}

// ----- Combine everything into the final task list -----
export function applyLocalChanges(apiTasks) {
  const created = getCreatedTasks();
  const edits = getEdits();
  const deletedIds = getDeletedIds();

  const merged = [...created, ...apiTasks]
    .filter((task) => !deletedIds.includes(task.id))
    .map((task) => (edits[task.id] ? { ...task, ...edits[task.id] } : task));

  return merged;
}