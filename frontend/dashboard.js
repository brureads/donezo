const user = JSON.parse(
    sessionStorage.getItem("user") || "null"
);

const token = sessionStorage.getItem("token");

const $ = (id) => document.getElementById(id);

let categories = [];
let tasks = [];
let editingTaskId = null;
let editingCategoryId = null;
let loadVersion = 0;

const priorities = {
    1: "Baixa",
    2: "Média",
    3: "Alta"
};

const statuses = {
    1: "Pendente",
    2: "Em andamento",
    3: "Concluída"
};

// AUTENTICAÇÃO

function logout() {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");

    window.location.replace("index.html");
}

function showMessage(text, type = "success") {
    $("dashboardMessage").textContent = text;
    $("dashboardMessage").className = `message ${type}`;
}

function handleError(error) {
    if (error.status === 401) {
        logout();
        return;
    }

    showMessage(error.message, "error");
}

// ELEMENTOS DA INTERFACE

function createElement(tag, text = "", className = "") {
    const element = document.createElement(tag);

    element.textContent = text;
    element.className = className;

    return element;
}

function createButton(text, action, className = "") {
    const button = createElement("button", text, className);

    button.type = "button";

    button.addEventListener("click", async () => {
        button.disabled = true;

        try {
            await action();
        } catch (error) {
            handleError(error);
        } finally {
            button.disabled = false;
        }
    });

    return button;
}

function createTag(text, className = "") {
    return createElement("span", text, `tag ${className}`);
}

// CATEGORIAS

function updateCategoryOptions() {
    const selects = [
        [$("taskCategory"), "Sem categoria"],
        [$("filterCategory"), "Todas as categorias"]
    ];

    selects.forEach(([select, placeholder]) => {
        const previousValue = select.value;

        select.replaceChildren(new Option(placeholder, ""));

        categories.forEach(category => {
            select.add(new Option(category.name, category.id));
        });

        if (categories.some(c => c.id === previousValue)) {
            select.value = previousValue;
        }
    });
}

function renderCategories() {
    const list = $("categoryList");

    list.replaceChildren();

    if (!categories.length) {
        list.appendChild(createElement(
            "p",
            "Nenhuma categoria cadastrada.",
            "empty-state"
        ));

        return;
    }

    categories.forEach(category => {
        const row = createElement("div", "", "category-row");
        const name = createElement("strong", category.name);
        const actions = createElement("div", "", "task-actions");

        actions.append(
            createButton("Editar", () => editCategory(category),
                "secondary-button"),

            createButton("Excluir", () => deleteCategory(category),
                "danger-button")
        );

        row.append(name, actions);
        list.appendChild(row);
    });
}

function editCategory(category) {
    editingCategoryId = category.id;

    $("categoryName").value = category.name;
    $("saveCategoryButton").textContent = "Salvar";
    $("cancelCategoryButton").hidden = false;

    $("categoryName").focus();
}

function resetCategoryForm() {
    editingCategoryId = null;

    $("categoryForm").reset();
    $("saveCategoryButton").textContent = "Adicionar";
    $("cancelCategoryButton").hidden = true;
}

async function saveCategory(event) {
    event.preventDefault();

    const button = $("saveCategoryButton");
    const name = $("categoryName").value.trim();

    if (!name) {
        showMessage("Informe o nome da categoria.", "error");
        return;
    }

    button.disabled = true;

    try {
        if (editingCategoryId) {
            await apiRequest(
                `/categories/${editingCategoryId}`,
                "PUT",
                { name }
            );

            showMessage("Categoria atualizada!");
        } else {
            await apiRequest("/categories", "POST", { name });

            showMessage("Categoria criada!");
        }

        resetCategoryForm();

        await loadDashboard();

    } catch (error) {
        handleError(error);
    } finally {
        button.disabled = false;
    }
}

async function deleteCategory(category) {
    const confirmed = confirm(
        `Excluir a categoria "${category.name}"? ` +
        "As tarefas vinculadas continuarão existindo."
    );

    if (!confirmed) return;

    await apiRequest(`/categories/${category.id}`, "DELETE");

    resetCategoryForm();

    showMessage("Categoria excluída!");

    await loadDashboard();
}

// ESTATÍSTICAS

function updateStats() {
    $("totalTasks").textContent = tasks.length;

    $("pendingTasks").textContent =
        tasks.filter(task => task.status === 1).length;

    $("progressTasks").textContent =
        tasks.filter(task => task.status === 2).length;

    $("completedTasks").textContent =
        tasks.filter(task => task.status === 3).length;
}

// TAREFAS

function renderTasks(taskItems) {
    const list = $("taskList");

    list.replaceChildren();

    if (!taskItems.length) {
        list.appendChild(createElement(
            "p",
            "Nenhuma tarefa encontrada.",
            "empty-state"
        ));

        return;
    }

    taskItems.forEach(task => {
        const card = createElement("article", "", "task-card");

        const title = createElement("h3", task.title);

        const description = createElement(
            "p",
            task.description || "Sem descrição.",
            "task-description"
        );

        const meta = createElement("div", "", "task-meta");

        meta.append(
            createTag(
                priorities[task.priority],
                `priority-${task.priority}`
            ),

            createTag(
                statuses[task.status],
                `status-${task.status}`
            )
        );

        const category = categories.find(
            item => item.id === task.categoryId
        );

        meta.appendChild(
            createTag(category?.name || "Sem categoria")
        );

        if (task.dueDate) {
            const date = new Date(task.dueDate);

            meta.appendChild(
                createTag(date.toLocaleString("pt-BR"))
            );
        }

        if (task.isOverdue) {
            meta.appendChild(createTag("Atrasada", "overdue"));
        }

        const actions = createElement("div", "", "task-actions");

        actions.append(
            createButton(
                task.status === 3 ? "Reabrir" : "Concluir",
                () => toggleTaskStatus(task),
                "complete-button"
            ),

            createButton(
                "Editar",
                () => editTask(task),
                "secondary-button"
            ),

            createButton(
                "Excluir",
                () => deleteTask(task),
                "danger-button"
            )
        );

        card.append(title, description, meta, actions);
        list.appendChild(card);
    });
}

function openTaskForm() {
    editingTaskId = null;

    $("taskForm").reset();
    $("taskFormTitle").textContent = "Nova tarefa";
    $("taskStatus").value = "1";
    $("taskStatus").disabled = true;
    $("taskForm").hidden = false;

    $("taskTitle").focus();
}

function closeTaskForm() {
    editingTaskId = null;

    $("taskForm").reset();
    $("taskForm").hidden = true;
}

function toLocalInput(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);

    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
}

function editTask(task) {
    editingTaskId = task.id;

    $("taskFormTitle").textContent = "Editar tarefa";

    $("taskTitle").value = task.title;
    $("taskDescription").value = task.description || "";
    $("taskPriority").value = task.priority;
    $("taskStatus").value = task.status;
    $("taskStatus").disabled = false;
    $("taskDueDate").value = toLocalInput(task.dueDate);
    $("taskCategory").value = task.categoryId || "";

    $("taskForm").hidden = false;
    $("taskTitle").focus();
}

async function saveTask(event) {
    event.preventDefault();

    const button = $("taskForm").querySelector(
        'button[type="submit"]'
    );

    const title = $("taskTitle").value.trim();
    const dueDate = $("taskDueDate").value;

    if (!title) {
        showMessage("Informe o título da tarefa.", "error");
        return;
    }

    const body = {
        title,
        description: $("taskDescription").value.trim() || null,
        priority: Number($("taskPriority").value),
        status: editingTaskId
            ? Number($("taskStatus").value)
            : 1,
        dueDate: dueDate
            ? new Date(dueDate).toISOString()
            : null,
        categoryId: $("taskCategory").value || null
    };

    button.disabled = true;

    try {
        if (editingTaskId) {
            await apiRequest(
                `/tasks/${editingTaskId}`,
                "PUT",
                body
            );

            showMessage("Tarefa atualizada!");
        } else {
            await apiRequest("/tasks", "POST", body);

            showMessage("Tarefa criada!");
        }

        closeTaskForm();

        await loadDashboard();

    } catch (error) {
        handleError(error);
    } finally {
        button.disabled = false;
    }
}

async function toggleTaskStatus(task) {
    const newStatus = task.status === 3 ? 1 : 3;

    await apiRequest(`/tasks/${task.id}`, "PUT", {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: newStatus,
        dueDate: task.dueDate,
        categoryId: task.categoryId
    });

    showMessage(
        newStatus === 3
            ? "Tarefa concluída! Parabéns!"
            : "Tarefa reaberta!"
    );

    await loadDashboard();
}

async function deleteTask(task) {
    if (!confirm(`Deseja excluir a tarefa "${task.title}"?`)) {
        return;
    }

    await apiRequest(`/tasks/${task.id}`, "DELETE");

    if (editingTaskId === task.id) {
        closeTaskForm();
    }

    showMessage("Tarefa excluída!");

    await loadDashboard();
}

// FILTROS INTEGRADOS À API

async function applyFilters() {
    const version = ++loadVersion;
    const params = new URLSearchParams();

    const status = $("filterStatus").value;
    const priority = $("filterPriority").value;
    const categoryId = $("filterCategory").value;

    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    if (categoryId) params.set("categoryId", categoryId);

    const query = params.toString();

    const filteredTasks = query
        ? await apiRequest(`/tasks?${query}`)
        : tasks;

    if (version === loadVersion) {
        renderTasks(filteredTasks);
    }
}

// CARREGAR PAINEL

async function loadDashboard() {
    try {
        [categories, tasks] = await Promise.all([
            apiRequest("/categories"),
            apiRequest("/tasks")
        ]);

        updateStats();
        updateCategoryOptions();
        renderCategories();

        await applyFilters();

    } catch (error) {
        handleError(error);
    }
}

// INICIALIZAÇÃO

if (
    !user ||
    !token ||
    !Number.isFinite(Date.parse(user.expiresAt)) ||
    Date.parse(user.expiresAt) <= Date.now()
) {
    logout();

} else {
    $("welcome").textContent = `Olá, ${user.name}! ♡`;

    $("logoutButton").addEventListener("click", logout);

    $("newTaskButton").addEventListener("click", openTaskForm);

    $("cancelTaskButton").addEventListener("click", closeTaskForm);

    $("taskForm").addEventListener("submit", saveTask);

    $("categoryForm").addEventListener("submit", saveCategory);

    $("cancelCategoryButton").addEventListener(
        "click",
        resetCategoryForm
    );

    [
        "filterStatus",
        "filterPriority",
        "filterCategory"
    ].forEach(id => {
        $(id).addEventListener("change", () => {
            applyFilters().catch(handleError);
        });
    });

    loadDashboard();
}