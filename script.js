document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");

  function getTodos() {
    return JSON.parse(localStorage.getItem("todos") || "[]");
  }

  function saveTodos(todos) {
    localStorage.setItem("todos", JSON.stringify(todos));
  }

  function escapeHtml(str) {
    return str.replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[m],
    );
  }

  function render() {
    const todos = getTodos();
    list.innerHTML = "";
    if (todos.length === 0) {
      list.innerHTML = "";
      return;
    }

    todos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = "todo-item item-enter";
      li.dataset.id = todo.id;

      const label = document.createElement("label");
      label.setAttribute("for", `cb-${todo.id}`);

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "toggle-checkbox";
      checkbox.id = `cb-${todo.id}`;
      checkbox.dataset.id = todo.id;
      checkbox.checked = !!todo.completed;

      const span = document.createElement("span");
      span.className = `text ${todo.completed ? "completed" : ""}`;
      span.dataset.id = todo.id;
      span.textContent = todo.text;

      label.appendChild(checkbox);
      label.appendChild(span);

      const delBtn = document.createElement("button");
      delBtn.className = "delete-btn";
      delBtn.dataset.id = todo.id;
      delBtn.type = "button";
      delBtn.textContent = "Delete";

      li.appendChild(label);
      li.appendChild(delBtn);
      list.appendChild(li);

      // remove the enter marker after animation completes
      setTimeout(() => li.classList.remove("item-enter"), 350);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const todos = getTodos();
    const todo = { id: Date.now().toString(), text, completed: false };
    todos.push(todo);
    saveTodos(todos);
    input.value = "";
    render();
  });

  list.addEventListener("click", (e) => {
    // Delete with animation
    if (e.target.classList.contains("delete-btn")) {
      const id = e.target.dataset.id;
      const li = e.target.closest("li");
      if (!li) return;
      li.classList.add("item-remove");
      // wait for animation then update storage and re-render
      setTimeout(() => {
        let todos = getTodos();
        todos = todos.filter((t) => t.id !== id);
        saveTodos(todos);
        render();
      }, 260);
      return;
    }

    // Toggle completed when checkbox clicked
    if (e.target.classList.contains("toggle-checkbox")) {
      const id = e.target.dataset.id;
      const todos = getTodos();
      const idx = todos.findIndex((t) => t.id === id);
      if (idx > -1) {
        todos[idx].completed = e.target.checked;
        saveTodos(todos);
        // update UI without re-rendering full list to preserve animations
        const span = list.querySelector(`.text[data-id="${id}"]`);
        if (span) {
          if (todos[idx].completed) span.classList.add("completed");
          else span.classList.remove("completed");
        }
      }
    }
  });

  render();
});
