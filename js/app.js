// Todo List App with jQuery

// Wait for DOM to be ready (equivalent to DOMContentLoaded in vanilla JS)
$(document).ready(function () {
  console.log("Todo List App initialized!");
  initializeApp();
});

function initializeApp() {
  console.log("Initializing application...");

  // Initialize theme toggle
  initThemeToggle();

  // Initialize task manager
  initTaskManager();
}

// Dark/Light theme management
function initThemeToggle() {
  // Get saved theme or use light as default
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);

  // Listen for toggle button clicks
  $("#theme-toggle").on("click", function () {
    console.log("Theme toggle clicked!");

    // Determine current theme
    const currentTheme = $("body").hasClass("dark-theme") ? "dark" : "light";

    // Switch to other theme
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    // Apply new theme
    applyTheme(newTheme);

    // Save to localStorage
    localStorage.setItem("theme", newTheme);
  });
}

function applyTheme(theme) {
  const $body = $("body");
  const $navbar = $(".navbar");
  const $themeIcon = $("#theme-toggle i");
  const $cards = $(".card");
  const $inputs = $(".form-control");
  const $textMuted = $(".text-muted");
  const $checkboxes = $(".form-check-input");

  if (theme === "dark") {
    // Apply dark theme
    $body.addClass("dark-theme");
    $navbar
      .removeClass("navbar-light bg-light")
      .addClass("navbar-dark bg-dark");
    $themeIcon.removeClass("bi-moon-fill").addClass("bi-sun-fill");

    // Cards
    $cards.addClass("bg-dark text-light border-secondary");

    // Muted text (dates, etc.) - make them visible in dark theme
    $textMuted.removeClass("text-muted").addClass("text-light-muted");

    console.log("Dark theme applied");
  } else {
    // Apply light theme
    $body.removeClass("dark-theme");
    $navbar
      .removeClass("navbar-dark bg-dark")
      .addClass("navbar-light bg-light");
    $themeIcon.removeClass("bi-sun-fill").addClass("bi-moon-fill");

    // Cards
    $cards.removeClass("bg-dark text-light border-secondary");

    // Muted text - restore original class
    $(".text-light-muted")
      .removeClass("text-light-muted")
      .addClass("text-muted");

    console.log("Light theme applied");
  }
}

// Task management
let tasks = []; // Array to store our tasks

function initTaskManager() {
  console.log("Initializing task manager...");

  // Load saved tasks
  loadTasksFromStorage();

  // Listen for form submission
  $("#add-task-form").on("submit", function (event) {
    event.preventDefault(); // Prevent page reload
    addNewTask();
  });

  // Auto focus on input field
  $("#task-input").focus();
}

function addNewTask() {
  const $input = $("#task-input");
  const taskText = $input.val().trim();

  // Validation
  if (taskText === "") {
    showAlert("Veuillez entrer une tâche !", "warning");
    return;
  }

  if (taskText.length > 100) {
    showAlert("La tâche ne doit pas dépasser 100 caractères !", "warning");
    return;
  }

  // Create task object
  const task = {
    id: Date.now(), // Unique ID based on timestamp
    text: taskText,
    completed: false,
    createdAt: new Date(),
  };

  // Add to our array
  tasks.push(task);

  // Display the task
  renderTask(task);

  // Clear input and refocus
  $input.val("").focus();

  // Save to localStorage
  saveTasksToStorage();

  // Update display
  updateTasksDisplay();

  // Success message
  showAlert("Tâche ajoutée avec succès !", "success");

  console.log("New task added:", task);
}

function renderTask(task) {
  const $taskCard = $(`
        <div class="card mb-3 task-item" data-task-id="${task.id}">
            <div class="card-body d-flex align-items-center">
                <div class="form-check me-3">
                    <input class="form-check-input task-checkbox" type="checkbox" ${
                      task.completed ? "checked" : ""
                    }>
                </div>
                <div class="flex-grow-1">
                    <span class="task-text ${
                      task.completed
                        ? "text-decoration-line-through text-muted"
                        : ""
                    }">${task.text}</span>
                    <small class="d-block text-muted">Créée le ${formatDate(
                      task.createdAt
                    )}</small>
                </div>
                <button class="btn btn-outline-danger btn-sm delete-task-btn">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        </div>
    `);

  // Apply current theme to new card
  if ($("body").hasClass("dark-theme")) {
    $taskCard.addClass("bg-dark text-light border-secondary");
    // Apply dark theme to internal elements (dates)
    $taskCard
      .find(".text-muted")
      .removeClass("text-muted")
      .addClass("text-light-muted");
  }

  // Remove "no tasks" message if it exists
  $("#tasks-container .text-center").remove();

  // Fade in animation
  $taskCard.hide().prependTo("#tasks-container").fadeIn(300);

  // Attach events
  attachTaskEvents($taskCard);
}

function attachTaskEvents($taskCard) {
  const taskId = parseInt($taskCard.data("task-id"));

  // Checkbox event
  $taskCard.find(".task-checkbox").on("change", function () {
    toggleTaskCompletion(taskId, $(this).is(":checked"));
  });

  // Delete button event
  $taskCard.find(".delete-task-btn").on("click", function () {
    deleteTask(taskId);
  });
}

function toggleTaskCompletion(taskId, isCompleted) {
  // Find task in our array
  const task = tasks.find((t) => t.id === taskId);
  if (task) {
    task.completed = isCompleted;

    // Update display
    const $taskCard = $(`.task-item[data-task-id="${taskId}"]`);
    const $taskText = $taskCard.find(".task-text");

    if (isCompleted) {
      // Use appropriate class based on theme
      const mutedClass = $("body").hasClass("dark-theme")
        ? "text-light-muted"
        : "text-muted";
      $taskText.addClass(`text-decoration-line-through ${mutedClass}`);
    } else {
      // Remove all strikethrough classes
      $taskText.removeClass(
        "text-decoration-line-through text-muted text-light-muted"
      );
    }

    // Save to storage
    saveTasksToStorage();

    console.log(
      `Task ${taskId} ${isCompleted ? "completed" : "uncompleted"}`
    );
  }
}

function deleteTask(taskId) {
  // Find task index
  const taskIndex = tasks.findIndex((t) => t.id === taskId);

  if (taskIndex !== -1) {
    // Remove from array
    tasks.splice(taskIndex, 1);

    // Fade out animation
    const $taskCard = $(`.task-item[data-task-id="${taskId}"]`);
    $taskCard.fadeOut(300, function () {
      $(this).remove();
      updateTasksDisplay();
    });

    // Save to storage
    saveTasksToStorage();

    console.log(`Task ${taskId} deleted`);
  }
}

function updateTasksDisplay() {
  const $container = $("#tasks-container");
  const taskCards = $container.find(".task-item");

  if (taskCards.length === 0) {
    // Determine text class based on theme
    const textClass = $("body").hasClass("dark-theme")
      ? "text-light-muted"
      : "text-muted";

    // Show "no tasks" message
    $container.html(`
            <div class="text-center ${textClass} py-5">
                <i class="bi bi-clipboard-check fs-1 d-block mb-3 opacity-50"></i>
                <p class="mb-0">Aucune tâche pour le moment.</p>
                <small>Ajoutez votre première tâche ci-dessus !</small>
            </div>
        `);
  }
}

function showAlert(message, type = "info") {
  const $alert = $(`
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `);

  $("#alert-container").empty().append($alert);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    $alert.fadeOut(300, () => $alert.remove());
  }, 3000);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function saveTasksToStorage() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasksFromStorage() {
  const savedTasks = localStorage.getItem("tasks");
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
    tasks.forEach((task) => renderTask(task));
    updateTasksDisplay();
    console.log(`${tasks.length} task(s) loaded from localStorage`);
  }
}
