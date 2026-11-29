
"use strict";

const data = {
  page: "dashboard",

  tasks: [
    { id: 1, name: "Organizar planejamento semanal", done: false },
    { id: 2, name: "Revisar projetos", done: false },
    { id: 3, name: "Atualizar tarefas", done: true }
  ],

  projects: [
    { name: "ORBIT 1.0", description: "Desenvolvimento da plataforma.", progress: 65 },
    { name: "Organização pessoal", description: "Planejamento da rotina.", progress: 40 }
  ],

  habits: [
    { name: "Ler por 20 minutos", done: false },
    { name: "Planejar o dia", done: true },
    { name: "Estudar algo novo", done: false }
  ],

  goals: [
    { name: "Concluir o ORBIT 1.0", progress: 65 },
    { name: "Criar uma rotina consistente", progress: 45 }
  ]
};

const content = document.getElementById("content");
const pageTitle = document.getElementById("page-title");
const sidebar = document.querySelector(".sidebar");

const names = {
  dashboard: "Visão geral",
  tasks: "Tarefas",
  projects: "Projetos",
  habits: "Hábitos",
  goals: "Metas",
  calendar: "Calendário"
};

function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 2500);
}

function heading(title, description, button = "") {
  return `
    <div class="page-heading">
      <h1>${title}</h1>
      <p>${description}</p>
      ${button}
    </div>
  `;
}

function addButton(label, action) {
  return `<button class="btn" data-action="${action}">${label}</button>`;
}

function taskList(tasks) {
  if (!tasks.length) {
    return '<p class="empty">Nenhuma tarefa encontrada.</p>';
  }

  return `
    <div class="list">
      ${tasks.map(task => `
        <div class="list-item ${task.done ? "done" : ""}">
          <span>${safe(task.name)}</span>
          <div class="actions">
            <button class="btn secondary"
              data-action="toggle-task" data-id="${task.id}">
              ${task.done ? "Desfazer" : "Concluir"}
            </button>
            <button class="btn delete"
              data-action="delete-task" data-id="${task.id}">
              Excluir
            </button>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function dashboard() {
  const pending = data.tasks.filter(t => !t.done).length;
  const completed = data.tasks.length - pending;
  const habitsDone = data.habits.filter(h => h.done).length;

  return `
    ${heading("Visão geral", "Bem-vindo ao seu workspace pessoal.")}

    <div class="stats">
      <article class="card">
        <div class="stat-label">Tarefas pendentes</div>
        <div class="stat-value">${pending}</div>
        <div class="stat-note">Aguardando conclusão</div>
      </article>

      <article class="card">
        <div class="stat-label">Tarefas concluídas</div>
        <div class="stat-value">${completed}</div>
        <div class="stat-note">Atividades finalizadas</div>
      </article>

      <article class="card">
        <div class="stat-label">Projetos</div>
        <div class="stat-value">${data.projects.length}</div>
        <div class="stat-note">Em andamento</div>
      </article>

      <article class="card">
        <div class="stat-label">Hábitos realizados</div>
        <div class="stat-value">${habitsDone}/${data.habits.length}</div>
        <div class="stat-note">Sua rotina de hoje</div>
      </article>
    </div>

    <div class="columns">
      <section class="card">
        <h3>Tarefas recentes</h3>
        ${taskList(data.tasks.slice(0, 5))}
        ${addButton("Ver todas as tarefas", "tasks")}
      </section>

      <section class="card">
        <h3>Resumo do ORBIT</h3>
        <p>Organize suas atividades, acompanhe seus projetos e evolua um dia de cada vez.</p>
      </section>
    </div>
  `;
}

function tasksPage() {
  return `
    ${heading(
      "Tarefas",
      "Organize suas atividades e acompanhe suas prioridades.",
      addButton("＋ Nova tarefa", "new-task")
    )}

    <div class="toolbar">
      <input class="field" id="task-search" placeholder="Pesquisar tarefa...">
      <select class="field" id="task-filter">
        <option value="all">Todas</option>
        <option value="pending">Pendentes</option>
        <option value="done">Concluídas</option>
      </select>
    </div>

    <section class="card" id="task-list">
      ${taskList(data.tasks)}
    </section>
  `;
}

function projectsPage() {
  return `
    ${heading("Projetos", "Acompanhe suas iniciativas.")}

    <div class="grid">
      ${data.projects.map(project => `
        <article class="card">
          <h3>${safe(project.name)}</h3>
          <p>${safe(project.description)}</p>
          <div class="progress">
            <div style="width:${project.progress}%"></div>
          </div>
          <p class="stat-note">${project.progress}% concluído</p>
        </article>
      `).join("")}
    </div>
  `;
}

function habitsPage() {
  const completed = data.habits.filter(h => h.done).length;

  return `
    ${heading("Hábitos", "Construa uma rotina positiva.")}

    <section class="card">
      <h3>Minha rotina: ${completed}/${data.habits.length}</h3>

      <div class="list">
        ${data.habits.map((habit, index) => `
          <div class="list-item">
            <span>${safe(habit.name)}</span>
            <button class="btn ${habit.done ? "secondary" : ""}"
              data-action="toggle-habit" data-id="${index}">
              ${habit.done ? "✓ Feito" : "Marcar feito"}
            </button>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function goalsPage() {
  return `
    ${heading("Metas", "Acompanhe seus objetivos.")}

    <div class="grid">
      ${data.goals.map(goal => `
        <article class="card">
          <h3>${safe(goal.name)}</h3>
          <div class="progress">
            <div style="width:${goal.progress}%"></div>
          </div>
          <p class="stat-note">${goal.progress}% concluído</p>
        </article>
      `).join("")}
    </div>
  `;
}

function calendarPage() {
  return `
    ${heading("Calendário", "Resumo das suas atividades.")}

    <section class="card">
      <h3>Agenda de tarefas</h3>
      ${taskList(data.tasks)}
    </section>
  `;
}

function render() {
  const pages = {
    dashboard: dashboard,
    tasks: tasksPage,
    projects: projectsPage,
    habits: habitsPage,
    goals: goalsPage,
    calendar: calendarPage
  };

  content.innerHTML = pages[data.page]();
  pageTitle.textContent = names[data.page];

  document.querySelectorAll(".nav button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === data.page
    );
  });
}

function navigate(page) {
  if (!names[page]) return;

  data.page = page;
  sidebar.classList.remove("open");
  render();
}

function openTaskModal() {
  document.getElementById("modal").innerHTML = `
    <div class="modal-bg">
      <div class="modal-box">
        <h3>Nova tarefa</h3>

        <form id="task-form">
          <input class="field" name="name"
            placeholder="Nome da tarefa" required maxlength="100">

          <div class="actions">
            <button class="btn" type="submit">Salvar</button>
            <button class="btn secondary" type="button"
              data-action="close-modal">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function filterTasks() {
  const search = document.getElementById("task-search");
  const filter = document.getElementById("task-filter");
  const list = document.getElementById("task-list");

  if (!search || !filter || !list) return;

  const term = search.value.toLowerCase();
  const status = filter.value;

  const filtered = data.tasks.filter(task => {
    const matchesName = task.name.toLowerCase().includes(term);

    const matchesStatus =
      status === "all" ||
      (status === "pending" && !task.done) ||
      (status === "done" && task.done);

    return matchesName && matchesStatus;
  });

  list.innerHTML = taskList(filtered);
}

/* MENU PRINCIPAL */

document.querySelectorAll(".nav button").forEach(button => {
  button.addEventListener("click", function() {
    navigate(this.dataset.page);
  });
});

/* OUTROS CLIQUES */

content.addEventListener("click", function(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  if (action === "tasks") navigate("tasks");

  if (action === "new-task") openTaskModal();

  if (action === "toggle-task") {
    const task = data.tasks.find(t => t.id === id);
    if (task) task.done = !task.done;
    render();
  }

  if (action === "delete-task") {
    data.tasks = data.tasks.filter(t => t.id !== id);
    render();
    showToast("Tarefa excluída.");
  }

  if (action === "toggle-habit") {
    if (data.habits[id]) {
      data.habits[id].done = !data.habits[id].done;
    }
    render();
  }
});

document.getElementById("modal").addEventListener("click", function(event) {
  if (event.target.dataset.action === "close-modal" ||
      event.target.classList.contains("modal-bg")) {
    this.innerHTML = "";
  }
});

/* FORMULÁRIO DE TAREFA */

document.getElementById("modal").addEventListener("submit", function(event) {
  if (event.target.id !== "task-form") return;

  event.preventDefault();

  const name = new FormData(event.target).get("name").trim();
  if (!name) return;

  const nextId = data.tasks.reduce(
    (max, task) => Math.max(max, task.id), 0
  ) + 1;

  data.tasks.unshift({
    id: nextId,
    name: name,
    done: false
  });

  this.innerHTML = "";
  navigate("tasks");
  showToast("Tarefa adicionada!");
});

/* PESQUISA */

content.addEventListener("input", function(event) {
  if (event.target.id === "task-search") filterTasks();
});

content.addEventListener("change", function(event) {
  if (event.target.id === "task-filter") filterTasks();
});

/* MENU PARA CELULAR */

document.getElementById("menu-toggle").addEventListener("click", function() {
  sidebar.classList.toggle("open");
});

/* DATA E INICIALIZAÇÃO */

document.getElementById("current-date").textContent =
  new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date());

render();
