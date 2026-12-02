import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "todo-items";

// Read saved tasks from localStorage (falls back to an empty list)
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Ascending (A -> Z), case-insensitive, numbers compared naturally (task 2 < task 10)
function compareTasks(a, b) {
  return a.text.localeCompare(b.text, undefined, {
    sensitivity: "base",
    numeric: true,
  });
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks); // [{ id, text }]
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const inputRef = useRef(null);
  const nextId = useRef(tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1);

  // Persist tasks whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      /* storage unavailable: app still works, just not persisted */
    }
  }, [tasks]);

  // Always display the list in ascending order
  const sortedTasks = useMemo(() => [...tasks].sort(compareTasks), [tasks]);

  function handleAdd(e) {
    e.preventDefault(); // handles both the Add click and pressing Enter

    const trimmed = text.trim();

    if (!trimmed) {
      setError("Please enter a task.");
      inputRef.current.focus();
      return;
    }

    const isDuplicate = tasks.some(
      (t) => t.text.toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setError(`"${trimmed}" is already in your list.`);
      inputRef.current.focus();
      return;
    }

    setTasks((prev) => [...prev, { id: nextId.current++, text: trimmed }]);
    setText(""); // clear the field only after a successful add
    setError("");
    inputRef.current.focus();
  }

  function handleDelete(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setError("");
    inputRef.current.focus();
  }

  return (
    <div>
      <h1>Todo List</h1>

      <form onSubmit={handleAdd} autoComplete="off">
        <label htmlFor="todo-input">New task: </label>
        <input
          id="todo-input"
          ref={inputRef}
          type="text"
          placeholder="Enter a task"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
          autoFocus
        />
        <button type="submit">Add</button>
      </form>

      {/* Announced by screen readers when it changes */}
      <p role="status" aria-live="polite">
        {error}
      </p>

      <ul>
        {sortedTasks.map((task) => (
          <li key={task.id}>
            {task.text}{" "}
            <button
              type="button"
              onClick={() => handleDelete(task.id)}
              aria-label={`Delete task: ${task.text}`}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {tasks.length === 0 && <p>No tasks yet. Add one above!</p>}
    </div>
  );
}
