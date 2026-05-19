import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
import {
  getDatabase,
  onValue,
  push,
  ref,
  remove,
  serverTimestamp,
  update,
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBOMiabdTZbD0laVYlYfBm0_T3qKv7LoUo",
  authDomain: "daye-edcb4.firebaseapp.com",
  projectId: "daye-edcb4",
  databaseURL: "https://daye-edcb4-default-rtdb.firebaseio.com/",
  storageBucket: "daye-edcb4.firebasestorage.app",
  messagingSenderId: "355925590527",
  appId: "1:355925590527:web:c00661b67390760ead67ca",
  measurementId: "G-ZH738Q77CY",
};

const app = initializeApp(firebaseConfig);
getAnalytics(app);

const database = getDatabase(app);
const todosRef = ref(database, "todos");

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const emptyMessage = document.querySelector("#empty-message");
const totalCount = document.querySelector("#total-count");
const doneCount = document.querySelector("#done-count");

let todos = [];

onValue(todosRef, (snapshot) => {
  const data = snapshot.val();

  todos = data
    ? Object.entries(data)
        .map(([id, todo]) => ({
          id,
          text: todo.text,
          done: Boolean(todo.done),
          createdAt: todo.createdAt ?? 0,
        }))
        .sort((a, b) => b.createdAt - a.createdAt)
    : [];

  renderTodos();
});

todoForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();

  if (!text) {
    return;
  }

  try {
    await push(todosRef, {
      text,
      done: false,
      createdAt: serverTimestamp(),
    });

    todoInput.value = "";
  } catch (error) {
    console.error(error);
    alert("할일을 저장하지 못했습니다. Firebase 설정을 확인해주세요.");
  }
});

todoList.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const todoItem = button.closest(".todo-item");
  const todoId = todoItem.dataset.id;

  if (button.classList.contains("edit-button")) {
    editTodo(todoId);
  }

  if (button.classList.contains("delete-button")) {
    deleteTodo(todoId);
  }
});

todoList.addEventListener("change", async (event) => {
  if (!event.target.classList.contains("todo-check")) {
    return;
  }

  const todoId = event.target.closest(".todo-item").dataset.id;

  try {
    await update(getTodoRef(todoId), {
      done: event.target.checked,
    });
  } catch (error) {
    console.error(error);
    alert("완료 상태를 저장하지 못했습니다.");
  }
});

async function editTodo(todoId) {
  const todo = todos.find((item) => item.id === todoId);

  if (!todo) {
    return;
  }

  const nextText = prompt("수정할 내용을 입력하세요.", todo.text);

  if (nextText === null) {
    return;
  }

  const trimmedText = nextText.trim();

  if (!trimmedText) {
    alert("할일 내용은 비워둘 수 없습니다.");
    return;
  }

  try {
    await update(getTodoRef(todoId), {
      text: trimmedText,
    });
  } catch (error) {
    console.error(error);
    alert("할일을 수정하지 못했습니다.");
  }
}

async function deleteTodo(todoId) {
  const shouldDelete = confirm("이 할일을 삭제할까요?");

  if (!shouldDelete) {
    return;
  }

  try {
    await remove(getTodoRef(todoId));
  } catch (error) {
    console.error(error);
    alert("할일을 삭제하지 못했습니다.");
  }
}

function renderTodos() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item${todo.done ? " done" : ""}`;
    item.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.className = "todo-check";
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", `${todo.text} 완료 표시`);

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.textContent = "수정";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "삭제";

    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    todoList.append(item);
  });

  updateStats();
}

function updateStats() {
  const completedCount = todos.filter((todo) => todo.done).length;

  totalCount.textContent = `전체 ${todos.length}개`;
  doneCount.textContent = `완료 ${completedCount}개`;
  emptyMessage.classList.toggle("visible", todos.length === 0);
}

function getTodoRef(todoId) {
  return ref(database, `todos/${todoId}`);
}
