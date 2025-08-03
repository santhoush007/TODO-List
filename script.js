document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const taskForm = document.getElementById("task-form");
    const taskNameInput = document.getElementById("task-name-input");
    const priorityInput = document.getElementById("priority-input");
    const startDateInput = document.getElementById("start-date-input");
    const dueDateInput = document.getElementById("due-date-input");
    const taskIdInput = document.getElementById("task-id-input");
    const addTaskBtn = document.getElementById("add-task-btn");
    const taskTableBody = document.getElementById("task-table-body");
    const sortByDateBtn = document.getElementById("sort-by-date-btn");
    const themeToggle = document.getElementById("theme-toggle");

    // Initialize tasks array from localStorage or as empty
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // --- RENDER & DISPLAY ---
    const renderTasks = () => {
        taskTableBody.innerHTML = ''; // Clear table
        
        // Update status before rendering
        updateTaskStatuses();
        
        tasks.forEach(task => {
            const row = document.createElement('tr');
            row.setAttribute('data-id', task.id);

            // Format dates for display
            const formattedStartDate = new Date(task.startDate).toLocaleDateString();
            const formattedDueDate = new Date(task.dueDate).toLocaleDateString();

            row.innerHTML = `
                <td data-label="Task Name">${task.name}</td>
                <td data-label="Start Date">${formattedStartDate}</td>
                <td data-label="Due Date">${formattedDueDate}</td>
                <td data-label="Priority"><span class="priority-badge priority-${task.priority}">${task.priority}</span></td>
                <td data-label="Status"><span class="status-badge status-${task.status}">${task.status}</span></td>
                <td data-label="Actions">
                    <select class="action-select status-changer" data-id="${task.id}">
                        <option value="Pending" ${task.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
                    </select>
                    <button class="action-btn edit-btn" data-id="${task.id}">✏️</button>
                    <button class="action-btn delete-btn" data-id="${task.id}">🗑️</button>
                </td>
            `;
            taskTableBody.appendChild(row);
        });
        saveTasks();
    };
    
    // --- TASK MANIPULATION ---
    const addTask = (name, priority, startDate, dueDate) => {
        const newTask = {
            id: Date.now(),
            name,
            priority,
            startDate,
            dueDate,
            status: 'Pending' // Default status
        };
        tasks.push(newTask);
        renderTasks();
    };

    const updateTask = (id, name, priority, startDate, dueDate) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.name = name;
            task.priority = priority;
            task.startDate = startDate;
            task.dueDate = dueDate;
        }
        renderTasks();
    };

    const deleteTask = (id) => {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
    };

    const updateTaskStatus = (id, newStatus) => {
        const task = tasks.find(t => t.id === id);
        if(task) {
            task.status = newStatus;
        }
        renderTasks();
    };

    const updateTaskStatuses = () => {
        const today = new Date().setHours(0, 0, 0, 0);
        tasks.forEach(task => {
            if (task.status !== 'Completed') {
                const dueDate = new Date(task.dueDate).setHours(0, 0, 0, 0);
                task.status = dueDate < today ? 'Overdue' : 'Pending';
            }
        });
    };

    // --- FORM & EDIT LOGIC ---
    const resetForm = () => {
        taskForm.reset();
        taskIdInput.value = '';
        addTaskBtn.textContent = 'Add Task';
        addTaskBtn.style.backgroundColor = ''; // Reset to default CSS color
    };

    const fillFormForEdit = (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            taskNameInput.value = task.name;
            priorityInput.value = task.priority;
            startDateInput.value = task.startDate;
            dueDateInput.value = task.dueDate;
            taskIdInput.value = task.id;
            addTaskBtn.textContent = 'Update Task';
            addTaskBtn.style.backgroundColor = '#28a745'; // Green for update
            taskNameInput.focus();
        }
    };
    
    // --- EVENT LISTENERS ---
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = parseInt(taskIdInput.value);
        const name = taskNameInput.value.trim();
        const priority = priorityInput.value;
        const startDate = startDateInput.value;
        const dueDate = dueDateInput.value;

        if (name && startDate && dueDate) {
            if (new Date(dueDate) < new Date(startDate)) {
                alert("Due date cannot be before the start date.");
                return;
            }

            if (id) {
                updateTask(id, name, priority, startDate, dueDate);
            } else {
                addTask(name, priority, startDate, dueDate);
            }
            resetForm();
        } else {
            alert('Please fill out all required fields.');
        }
    });

    taskTableBody.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        if (e.target.classList.contains('delete-btn')) {
            if(confirm('Are you sure you want to delete this task?')) {
                deleteTask(id);
            }
        }
        if (e.target.classList.contains('edit-btn')) {
            fillFormForEdit(id);
        }
    });
    
    taskTableBody.addEventListener('change', (e) => {
        if(e.target.classList.contains('status-changer')) {
            const id = parseInt(e.target.dataset.id);
            const newStatus = e.target.value;
            updateTaskStatus(id, newStatus);
        }
    });

    sortByDateBtn.addEventListener('click', () => {
        tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
        renderTasks();
    });

    themeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        saveTheme(themeToggle.checked);
    });

    // --- LOCAL STORAGE & INITIALIZATION ---
    const saveTasks = () => localStorage.setItem('tasks', JSON.stringify(tasks));
    const saveTheme = (isDarkMode) => localStorage.setItem('darkMode', isDarkMode);
    
    const loadTheme = () => {
        const isDarkMode = localStorage.getItem('darkMode') === 'true';
        themeToggle.checked = isDarkMode;
        if (isDarkMode) document.body.classList.add('dark-mode');
    };
    
    // Initial Load
    loadTheme();
    renderTasks();
});