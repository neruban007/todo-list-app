
document.addEventListener('DOMContentLoaded', () => {
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const filterAllBtn = document.getElementById('filter-all');
    const filterActiveBtn = document.getElementById('filter-active');
    const filterCompletedBtn = document.getElementById('filter-completed');

    let taskInput = document.getElementById('task-input');

    // Restore the input if it is missing from the HTML
    if (!taskInput) {
        taskInput = document.createElement('input');
        taskInput.id = 'task-input';
        taskInput.type = 'text';
        taskInput.placeholder = 'Add a new task...';
        taskInput.setAttribute('aria-label', 'New task');
        addTaskBtn.before(taskInput);
    }

    // Load tasks safely from local storage
    const loadTasks = () => {
        try {
            const storedTasks = JSON.parse(localStorage.getItem('tasks'));

            if (!Array.isArray(storedTasks)) return [];

            return storedTasks.filter(task =>
                task &&
                typeof task.text === 'string' &&
                typeof task.completed === 'boolean'
            );
        } catch (error) {
            console.warn('Unable to Load the tasks:', error);
            return [];
        }
    };

    let tasks = loadTasks();
    let filter = 'all';

    // Save tasks to local storage
    const saveTasks = () => {
        try {
            localStorage.setItem('tasks', JSON.stringify(tasks));
        } catch (error) {
            console.warn('Unable to save tasks:', error);
        }
    };

    // Display tasks based on the selected filter
    const renderTasks = () => {
        taskList.innerHTML = '';

        const filteredTasks = tasks.filter(task => {
            if (filter === 'active') return !task.completed;
            if (filter === 'completed') return task.completed;
            return true;
        });

        filteredTasks.forEach(task => {
            const taskItem = document.createElement('li');

            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;

            const taskText = document.createElement('span');
            taskText.className = 'task-text';
            taskText.textContent = task.text;

            // Toggle the correct task regardless of the filter
            taskText.addEventListener('click', () => {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            });

            const editInput = document.createElement('input');
            editInput.className = 'edit-input';
            editInput.type = 'text';
            editInput.value = task.text;
            editInput.setAttribute('aria-label', 'Edit task');

            // Save or cancel editing
            const finishEdit = (save) => {
                if (!taskItem.classList.contains('editing')) return;

                const newText = editInput.value.trim();

                // Prevent duplicate save operations
                taskItem.classList.remove('editing');

                if (save && newText && newText !== task.text) {
                    task.text = newText;
                    taskText.textContent = newText;
                    saveTasks();
                }

                editInput.value = task.text;
            };

            editInput.addEventListener('blur', () => {
                finishEdit(true);
            });

            // Enter saves changes and Escape cancels editing
            editInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                    e.preventDefault();
                    finishEdit(e.key === 'Enter');
                    editBtn.focus();
                }
            });

            // Edit button
            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'edit-btn';
            editBtn.textContent = 'Edit';

            editBtn.addEventListener('click', () => {
                taskItem.classList.add('editing');
                editInput.focus();
                editInput.select();
            });

            // Delete button
            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = 'Delete';

            deleteBtn.addEventListener('click', () => {
                // Find the original task instead of using the filtered index
                const index = tasks.indexOf(task);

                if (index === -1) return;

                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });

            taskItem.append(
                taskText,
                editInput,
                editBtn,
                deleteBtn
            );

            taskList.appendChild(taskItem);
        });

        updateFilterButtons();
    };

    // Add a new task
    const addTask = () => {
        const text = taskInput.value.trim();

        if (!text) return;

        tasks.push({
            text: text,
            completed: false
        });

        taskInput.value = '';

        saveTasks();
        renderTasks();

        // Restore focus for adding another task
        taskInput.focus();
    };

    // Change the current filter
    const setFilter = (newFilter) => {
        filter = newFilter;
        renderTasks();
    };

    // Highlight the selected filter button
    const updateFilterButtons = () => {
        filterAllBtn.classList.toggle('active', filter === 'all');
        filterActiveBtn.classList.toggle('active', filter === 'active');
        filterCompletedBtn.classList.toggle('active', filter === 'completed');
    };

    // Event listeners
    addTaskBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    filterAllBtn.addEventListener('click', () => {
        setFilter('all');
    });

    filterActiveBtn.addEventListener('click', () => {
        setFilter('active');
    });

    filterCompletedBtn.addEventListener('click', () => {
        setFilter('completed');
    });

    // Initial render
    renderTasks();
});
