
(function () {
"use strict";

const content = document.getElementById("app-content");
const sidebar = document.getElementById("sidebar");
const modal = document.getElementById("modal-container");
const breadcrumb = document.getElementById("breadcrumb");
const themeToggle = document.getElementById("theme-toggle");
const themeColor = document.getElementById("theme-color");

let currentPage = "dashboard";
let nextId = 10;
let taskFilter = "todas";

let tasks = [
  {id:1,title:"Organizar a semana",done:false,date:"",priority:"alta"},
  {id:2,title:"Planejar meus objetivos",done:true,date:"",priority:"media"},
  {id:3,title:"Revisar atividades",done:false,date:"",priority:"baixa"}
];

let projects = [
  {id:4,title:"Projeto pessoal",progress:40}
];

let habits = [
  {id:5,title:"Ler 20 minutos",done:false},
  {id:6,title:"Beber água",done:false}
];

let goals = [
  {id:7,title:"Concluir um projeto",progress:25}
];

let activities = [
  {icon:"✓",text:"ORBIT iniciado",date:new Date()}
];

const names = {
  dashboard:"Visão geral",
  tasks:"Tarefas",
  projects:"Projetos",
  habits:"Hábitos",
  goals:"Metas",
  calendar:"Calendário"
};

const today = new Date();
let displayedMonth = new Date(today.getFullYear(),today.getMonth(),1);
let selectedDate = getDateKey(today);

/* TEMA */

const sunIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M12 2v2"></path>
    <path d="M12 20v2"></path>
    <path d="m4.93 4.93 1.42 1.42"></path>
    <path d="m17.65 17.65 1.42 1.42"></path>
    <path d="M2 12h2"></path>
    <path d="M20 12h2"></path>
    <path d="m6.35 17.65-1.42 1.42"></path>
    <path d="m19.07 4.93-1.42 1.42"></path>
  </svg>
`;

const moonIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"></path>
  </svg>
`;

function setTheme(theme) {
  const isLight = theme === "light";

  document.documentElement.dataset.theme = isLight ? "light" : "dark";

  themeToggle.innerHTML = isLight ? moonIcon : sunIcon;

  const label = isLight ? "Ativar tema escuro" : "Ativar tema claro";

  themeToggle.setAttribute("aria-label",label);
  themeToggle.setAttribute("title",label);
  themeToggle.setAttribute("aria-pressed",String(isLight));

  themeColor.setAttribute(
    "content",
    isLight ? "#f4f5f9" : "#0b0d12"
  );
}

themeToggle.addEventListener("click",function() {
  const currentTheme = document.documentElement.dataset.theme;
  setTheme(currentTheme === "dark" ? "light" : "dark");
});

/* FUNÇÕES AUXILIARES */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g,function(c) {
    return {
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    }[c];
  });
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth()+1).padStart(2,"0");
  const day = String(date.getDate()).padStart(2,"0");

  return year + "-" + month + "-" + day;
}

function dateFromKey(key) {
  if (!key) return null;

  const parts = key.split("-").map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }

  return new Date(parts[0],parts[1]-1,parts[2]);
}

function formatTaskDate(key) {
  const date = dateFromKey(key);
  return date ? date.toLocaleDateString("pt-BR") : "";
}

function formatDate(date) {
  return date.toLocaleString("pt-BR",{
    day:"2-digit",
    month:"2-digit",
    hour:"2-digit",
    minute:"2-digit"
  });
}

function registerActivity(icon,text) {
  activities.unshift({
    icon:icon,
    text:text,
    date:new Date()
  });

  if (activities.length > 30) {
    activities.pop();
  }
}

function priorityLabel(priority) {
  const labels = {
    alta:"Alta",
    media:"Média",
    baixa:"Baixa"
  };

  return labels[priority] || "Média";
}

function priorityHTML(priority) {
  const valid = ["alta","media","baixa"].includes(priority)
    ? priority
    : "media";

  return `
    <span class="priority priority-${valid}">
      Prioridade ${priorityLabel(valid)}
    </span>
  `;
}

/* NAVEGAÇÃO */

function showPage(page) {
  if (!names[page]) return;

  currentPage = page;
  breadcrumb.textContent = "Workspace / " + names[page];

  document.querySelectorAll(".nav-btn").forEach(function(button) {
    const isActive = button.dataset.page === page;

    button.classList.toggle("active",isActive);

    if (isActive) {
      button.setAttribute("aria-current","page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  sidebar.classList.remove("open");

  document.getElementById("menu-toggle").setAttribute(
    "aria-expanded",
    "false"
  );

  render();
}

function render() {
  if (currentPage === "dashboard") renderDashboard();
  if (currentPage === "tasks") renderTasks();
  if (currentPage === "projects") renderProjects();
  if (currentPage === "habits") renderHabits();
  if (currentPage === "goals") renderGoals();
  if (currentPage === "calendar") renderCalendar();
}

/* VISÃO GERAL */

function renderDashboard() {
  const completed = tasks.filter(t => t.done).length;

  content.innerHTML = `
    <h1>Visão geral</h1>
    <p class="subtitle">Bem-vindo ao seu workspace pessoal.</p>

    <div class="grid">
      <div class="card">
        <div class="card-label">Total de tarefas</div>
        <div class="card-value">${tasks.length}</div>
      </div>

      <div class="card">
        <div class="card-label">Tarefas concluídas</div>
        <div class="card-value">${completed}</div>
      </div>

      <div class="card">
        <div class="card-label">Projetos</div>
        <div class="card-value">${projects.length}</div>
      </div>

      <div class="card">
        <div class="card-label">Hábitos</div>
        <div class="card-value">${habits.length}</div>
      </div>
    </div>

    <h2 class="section-title">Tarefas recentes</h2>

    ${tasks.slice(0,5).map(t => `
      <div class="item">
        <div>
          <strong class="${t.done ? "done" : ""}">
            ${escapeHTML(t.title)}
          </strong>
          <small>
            ${t.done ? "Concluída" : "Pendente"}
            ${t.date ? " • " + formatTaskDate(t.date) : ""}
          </small>
          ${priorityHTML(t.priority)}
        </div>
      </div>
    `).join("") || '<p class="empty">Nenhuma tarefa cadastrada.</p>'}

    <h2 class="section-title">Atividades recentes</h2>

    <div class="card">
      ${activities.slice(0,5).map(a => `
        <div class="activity">
          <div class="activity-icon">${escapeHTML(a.icon)}</div>
          <div class="activity-text">
            ${escapeHTML(a.text)}
            <small>${formatDate(a.date)}</small>
          </div>
        </div>
      `).join("") || '<p class="empty">Nenhuma atividade registrada.</p>'}
    </div>

    <div class="toolbar">
      <button class="btn" data-page="tasks">Ver tarefas</button>
      <button class="btn secondary" data-page="calendar">Abrir calendário</button>
    </div>
  `;
}

/* TAREFAS */

function renderTasks() {
  let filteredTasks = tasks;

  if (taskFilter === "pendentes") {
    filteredTasks = tasks.filter(t => !t.done);
  }

  if (taskFilter === "concluidas") {
    filteredTasks = tasks.filter(t => t.done);
  }

  content.innerHTML = `
    <h1>Tarefas</h1>
    <p class="subtitle">Organize suas atividades e prioridades.</p>

    <div class="toolbar">
      <button class="btn" data-action="new-task">+ Nova tarefa</button>

      <select class="filter-select" id="task-filter" aria-label="Filtrar tarefas">
        <option value="todas" ${taskFilter === "todas" ? "selected" : ""}>
          Todas as tarefas
        </option>
        <option value="pendentes" ${taskFilter === "pendentes" ? "selected" : ""}>
          Pendentes
        </option>
        <option value="concluidas" ${taskFilter === "concluidas" ? "selected" : ""}>
          Concluídas
        </option>
      </select>
    </div>

    <div class="grid">
      <div class="card">
        <div class="card-label">Total</div>
        <div class="card-value">${tasks.length}</div>
      </div>

      <div class="card">
        <div class="card-label">Pendentes</div>
        <div class="card-value">${tasks.filter(t => !t.done).length}</div>
      </div>

      <div class="card">
        <div class="card-label">Concluídas</div>
        <div class="card-value">${tasks.filter(t => t.done).length}</div>
      </div>
    </div>

    ${filteredTasks.map(t => `
      <div class="item">
        <div style="flex:1;min-width:0">
          <strong class="${t.done ? "done" : ""}">
            ${escapeHTML(t.title)}
          </strong>

          <small>
            ${t.done ? "Concluída" : "Pendente"}
            ${t.date ? " • " + formatTaskDate(t.date) : " • Sem data"}
          </small>

          ${priorityHTML(t.priority)}
        </div>

        <div class="item-actions">
          <button data-action="toggle-task" data-id="${t.id}">
            ${t.done ? "Reabrir" : "Concluir"}
          </button>
          <button data-action="edit-task" data-id="${t.id}">Editar</button>
          <button data-action="delete-task" data-id="${t.id}">Excluir</button>
        </div>
      </div>
    `).join("") || '<p class="empty">Nenhuma tarefa encontrada neste filtro.</p>'}
  `;
}

/* PROJETOS */

function renderProjects() {
  content.innerHTML = `
    <h1>Projetos</h1>
    <p class="subtitle">Acompanhe seus projetos pessoais.</p>

    <div class="toolbar">
      <button class="btn" data-action="new-project">+ Novo projeto</button>
    </div>

    ${projects.map(p => `
      <div class="item">
        <div style="flex:1">
          <strong>${escapeHTML(p.title)}</strong>
          <small>Progresso: ${p.progress}%</small>
          <div class="progress">
            <span style="width:${p.progress}%"></span>
          </div>
        </div>

        <div class="item-actions">
          <button data-action="edit-project" data-id="${p.id}">Editar</button>
          <button data-action="delete-project" data-id="${p.id}">Excluir</button>
        </div>
      </div>
    `).join("") || '<p class="empty">Nenhum projeto cadastrado.</p>'}
  `;
}

/* HÁBITOS */

function renderHabits() {
  content.innerHTML = `
    <h1>Hábitos</h1>
    <p class="subtitle">Acompanhe seus hábitos diários.</p>

    <div class="toolbar">
      <button class="btn" data-action="new-habit">+ Novo hábito</button>
    </div>

    ${habits.map(h => `
      <div class="item">
        <div>
          <strong class="${h.done ? "done" : ""}">
            ${escapeHTML(h.title)}
          </strong>
          <small>${h.done ? "Concluído hoje" : "Ainda não realizado"}</small>
        </div>

        <div class="item-actions">
          <button data-action="toggle-habit" data-id="${h.id}">
            ${h.done ? "Desmarcar" : "Concluir"}
          </button>
          <button data-action="delete-habit" data-id="${h.id}">Excluir</button>
        </div>
      </div>
    `).join("") || '<p class="empty">Nenhum hábito cadastrado.</p>'}
  `;
}

/* METAS */

function renderGoals() {
  content.innerHTML = `
    <h1>Metas</h1>
    <p class="subtitle">Defina e acompanhe seus objetivos.</p>

    <div class="toolbar">
      <button class="btn" data-action="new-goal">+ Nova meta</button>
    </div>

    ${goals.map(g => `
      <div class="item">
        <div style="flex:1">
          <strong>${escapeHTML(g.title)}</strong>
          <small>Progresso: ${g.progress}%</small>
          <div class="progress">
            <span style="width:${g.progress}%"></span>
          </div>
        </div>

        <div class="item-actions">
          <button data-action="edit-goal" data-id="${g.id}">Editar</button>
          <button data-action="delete-goal" data-id="${g.id}">Excluir</button>
        </div>
      </div>
    `).join("") || '<p class="empty">Nenhuma meta cadastrada.</p>'}
  `;
}

/* CALENDÁRIO */

function renderCalendar() {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();
  const firstDay = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();

  const monthName = displayedMonth.toLocaleDateString("pt-BR",{
    month:"long",
    year:"numeric"
  });

  let daysHTML = "";

  for (let i=0;i<firstDay;i++) {
    daysHTML += "<div></div>";
  }

  for (let day=1;day<=daysInMonth;day++) {
    const key = getDateKey(new Date(year,month,day));
    const isToday = key === getDateKey(today);
    const isSelected = key === selectedDate;
    const hasTasks = tasks.some(t => t.date === key);

    let classes = "calendar-day";

    if (isToday) classes += " today";
    if (isSelected) classes += " selected";

    daysHTML += `
      <button class="${classes}" data-date="${key}">
        <span class="day-number">${day}</span>
        ${hasTasks ? '<span class="day-dot"></span>' : ""}
      </button>
    `;
  }

  const selectedTasks = tasks.filter(t => t.date === selectedDate);
  const selectedDateObject = dateFromKey(selectedDate);

  const selectedLabel = selectedDateObject
    ? selectedDateObject.toLocaleDateString("pt-BR",{
        weekday:"long",
        day:"2-digit",
        month:"long",
        year:"numeric"
      })
    : "";

  content.innerHTML = `
    <h1>Calendário</h1>
    <p class="subtitle">Visualize e organize suas tarefas por data.</p>

    <div class="calendar-card">
      <div class="calendar-header">
        <h2>${escapeHTML(monthName)}</h2>

        <div class="calendar-controls">
          <button data-action="previous-month" aria-label="Mês anterior">‹</button>
          <button data-action="today">Hoje</button>
          <button data-action="next-month" aria-label="Próximo mês">›</button>
        </div>
      </div>

      <div class="calendar-weekdays">
        <div>Dom</div><div>Seg</div><div>Ter</div>
        <div>Qua</div><div>Qui</div><div>Sex</div><div>Sáb</div>
      </div>

      <div class="calendar-days">${daysHTML}</div>

      <p class="empty">
        <span style="color:var(--green)">●</span> Dia com tarefas
        &nbsp;&nbsp;
        <span style="color:var(--primary)">●</span> Dia selecionado
      </p>
    </div>

    <h2 class="selected-day-title">
      Tarefas de ${escapeHTML(selectedLabel)}
    </h2>

    <div class="toolbar">
      <button class="btn" data-action="new-calendar-task">
        + Adicionar tarefa neste dia
      </button>
    </div>

    ${selectedTasks.map(t => `
      <div class="item">
        <div style="flex:1">
          <strong class="${t.done ? "done" : ""}">
            ${escapeHTML(t.title)}
          </strong>
          <small>${t.done ? "Concluída" : "Pendente"}</small>
          ${priorityHTML(t.priority)}
        </div>

        <div class="item-actions">
          <button data-action="toggle-task" data-id="${t.id}">
            ${t.done ? "Reabrir" : "Concluir"}
          </button>
          <button data-action="edit-task" data-id="${t.id}">Editar</button>
          <button data-action="delete-task" data-id="${t.id}">Excluir</button>
        </div>
      </div>
    `).join("") || '<p class="empty">Nenhuma tarefa para este dia.</p>'}
  `;
}

/* MODAIS */

function closeModal() {
  modal.innerHTML = "";
}

function openModal(title,fields,onSave) {
  modal.innerHTML = `
    <div class="modal-bg" id="modal-overlay">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h2 id="modal-title">${title}</h2>

        <form id="data-form">
          ${fields}

          <div class="modal-actions">
            <button type="button" class="btn secondary" id="cancel-modal">
              Cancelar
            </button>
            <button type="submit" class="btn">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const overlay = document.getElementById("modal-overlay");
  const cancelButton = document.getElementById("cancel-modal");
  const form = document.getElementById("data-form");

  overlay.addEventListener("click",function(event) {
    if (event.target === overlay) closeModal();
  });

  cancelButton.addEventListener("click",closeModal);

  form.addEventListener("submit",function(event) {
    event.preventDefault();

    const data = new FormData(form);
    onSave(data);

    closeModal();
    render();
  });

  const firstInput = form.querySelector("input, select");
  if (firstInput) firstInput.focus();
}

function textField(label,name,value) {
  return `
    <div class="form-group">
      <label for="field-${name}">${label}</label>
      <input
        id="field-${name}"
        name="${name}"
        value="${escapeHTML(value || "")}"
        required
        maxlength="100"
      >
    </div>
  `;
}

function numberField(label,name,value) {
  return `
    <div class="form-group">
      <label for="field-${name}">${label}</label>
      <input
        id="field-${name}"
        type="number"
        name="${name}"
        min="0"
        max="100"
        value="${value == null ? 0 : value}"
        required
      >
    </div>
  `;
}

function dateField(label,name,value) {
  return `
    <div class="form-group">
      <label for="field-${name}">${label}</label>
      <input
        id="field-${name}"
        type="date"
        name="${name}"
        value="${escapeHTML(value || "")}"
      >
    </div>
  `;
}

function priorityField(value) {
  const selected = value || "media";

  return `
    <div class="form-group">
      <label for="field-priority">Prioridade</label>
      <select id="field-priority" name="priority" required>
        <option value="baixa" ${selected === "baixa" ? "selected" : ""}>Baixa</option>
        <option value="media" ${selected === "media" ? "selected" : ""}>Média</option>
        <option value="alta" ${selected === "alta" ? "selected" : ""}>Alta</option>
      </select>
    </div>
  `;
}

/* FORMULÁRIOS DE TAREFAS */

function openTaskModal(date) {
  openModal(
    "Nova tarefa",
    textField("Nome da tarefa","title","") +
    dateField("Data da tarefa (opcional)","date",date || "") +
    priorityField("media"),
    function(data) {
      const title = data.get("title").trim();

      tasks.push({
        id:nextId++,
        title:title,
        done:false,
        date:data.get("date"),
        priority:data.get("priority")
      });

      registerActivity("＋","Tarefa criada: " + title);
    }
  );
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  openModal(
    "Editar tarefa",
    textField("Nome da tarefa","title",task.title) +
    dateField("Data da tarefa (opcional)","date",task.date) +
    priorityField(task.priority),
    function(data) {
      task.title = data.get("title").trim();
      task.date = data.get("date");
      task.priority = data.get("priority");

      registerActivity("✎","Tarefa atualizada: " + task.title);
    }
  );
}

/* FILTROS */

document.addEventListener("change",function(event) {
  if (event.target.id === "task-filter") {
    taskFilter = event.target.value;
    renderTasks();
  }
});

/* EVENTOS DE CLIQUE */

document.addEventListener("click",function(event) {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.classList.contains("nav-btn")) {
    showPage(button.dataset.page);
    return;
  }

  if (button.dataset.page) {
    showPage(button.dataset.page);
    return;
  }

  if (button.dataset.date) {
    selectedDate = button.dataset.date;
    renderCalendar();
    return;
  }

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  if (!action) return;

  if (action === "previous-month") {
    displayedMonth = new Date(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth()-1,
      1
    );

    selectedDate = getDateKey(displayedMonth);
    renderCalendar();
    return;
  }

  if (action === "next-month") {
    displayedMonth = new Date(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth()+1,
      1
    );

    selectedDate = getDateKey(displayedMonth);
    renderCalendar();
    return;
  }

  if (action === "today") {
    displayedMonth = new Date(today.getFullYear(),today.getMonth(),1);
    selectedDate = getDateKey(today);
    renderCalendar();
    return;
  }

  if (action === "new-task") {
    openTaskModal("");
    return;
  }

  if (action === "new-calendar-task") {
    openTaskModal(selectedDate);
    return;
  }

  if (action === "edit-task") {
    editTask(id);
    return;
  }

  if (action === "toggle-task") {
    const task = tasks.find(t => t.id === id);

    if (task) {
      task.done = !task.done;

      registerActivity(
        task.done ? "✓" : "↶",
        (task.done ? "Tarefa concluída: " : "Tarefa reaberta: ") + task.title
      );
    }

    render();
    return;
  }

  if (action === "delete-task") {
    const task = tasks.find(t => t.id === id);

    if (task) {
      registerActivity("−","Tarefa excluída: " + task.title);
      tasks = tasks.filter(t => t.id !== id);
    }

    render();
    return;
  }

  /* PROJETOS */

  if (action === "new-project") {
    openModal(
      "Novo projeto",
      textField("Nome do projeto","title","") +
      numberField("Progresso (%)","progress",0),
      function(data) {
        const title = data.get("title").trim();

        projects.push({
          id:nextId++,
          title:title,
          progress:Number(data.get("progress"))
        });

        registerActivity("▣","Projeto criado: " + title);
      }
    );
    return;
  }

  if (action === "edit-project") {
    const project = projects.find(p => p.id === id);
    if (!project) return;

    openModal(
      "Editar projeto",
      textField("Nome do projeto","title",project.title) +
      numberField("Progresso (%)","progress",project.progress),
      function(data) {
        project.title = data.get("title").trim();
        project.progress = Number(data.get("progress"));

        registerActivity("✎","Projeto atualizado: " + project.title);
      }
    );
    return;
  }

  if (action === "delete-project") {
    const project = projects.find(p => p.id === id);

    if (project) {
      registerActivity("−","Projeto excluído: " + project.title);
      projects = projects.filter(p => p.id !== id);
    }

    render();
    return;
  }

  /* HÁBITOS */

  if (action === "new-habit") {
    openModal(
      "Novo hábito",
      textField("Nome do hábito","title",""),
      function(data) {
        const title = data.get("title").trim();

        habits.push({
          id:nextId++,
          title:title,
          done:false
        });

        registerActivity("↻","Hábito criado: " + title);
      }
    );
    return;
  }

  if (action === "toggle-habit") {
    const habit = habits.find(h => h.id === id);

    if (habit) {
      habit.done = !habit.done;

      registerActivity(
        habit.done ? "✓" : "↶",
        (habit.done ? "Hábito concluído: " : "Hábito desmarcado: ") + habit.title
      );
    }

    render();
    return;
  }

  if (action === "delete-habit") {
    const habit = habits.find(h => h.id === id);

    if (habit) {
      registerActivity("−","Hábito excluído: " + habit.title);
      habits = habits.filter(h => h.id !== id);
    }

    render();
    return;
  }

  /* METAS */

  if (action === "new-goal") {
    openModal(
      "Nova meta",
      textField("Nome da meta","title","") +
      numberField("Progresso (%)","progress",0),
      function(data) {
        const title = data.get("title").trim();

        goals.push({
          id:nextId++,
          title:title,
          progress:Number(data.get("progress"))
        });

        registerActivity("◎","Meta criada: " + title);
      }
    );
    return;
  }

  if (action === "edit-goal") {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    openModal(
      "Editar meta",
      textField("Nome da meta","title",goal.title) +
      numberField("Progresso (%)","progress",goal.progress),
      function(data) {
        goal.title = data.get("title").trim();
        goal.progress = Number(data.get("progress"));

        registerActivity("✎","Meta atualizada: " + goal.title);
      }
    );
    return;
  }

  if (action === "delete-goal") {
    const goal = goals.find(g => g.id === id);

    if (goal) {
      registerActivity("−","Meta excluída: " + goal.title);
      goals = goals.filter(g => g.id !== id);
    }

    render();
    return;
  }
});

/* MENU MOBILE */

document.getElementById("menu-toggle").addEventListener("click",function() {
  const isOpen = sidebar.classList.toggle("open");

  this.setAttribute("aria-expanded",String(isOpen));
});

/* INICIALIZAÇÃO */

document.getElementById("current-date").textContent =
  new Date().toLocaleDateString("pt-BR");

setTheme("dark");
showPage("dashboard");

})();
