// Хранилище задач в LocalStorage
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.init();
    }

    init() {
        this.renderTasks();
        this.renderCalendar();
        this.updateStats();
    }

    loadTasks() {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    addTask(taskData) {
        const task = {
            id: Date.now().toString(),
            title: taskData.title,
            description: taskData.description,
            priority: taskData.priority,
            dueDate: taskData.dueDate,
            tags: taskData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.renderCalendar();
        this.updateStats();
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveTasks();
        this.renderTasks();
        this.renderCalendar();
        this.updateStats();
    }

    toggleComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        const searchTerm = document.getElementById('searchTasks').value.toLowerCase();
        const priorityFilter = document.getElementById('filterPriority').value;

        const filteredTasks = this.tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm) ||
                                task.description.toLowerCase().includes(searchTerm);
            const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
            return matchesSearch && matchesPriority;
        });

        tasksList.innerHTML = '';

        if (filteredTasks.length === 0) {
            tasksList.innerHTML = '<p style="text-align: center; color: #666;">Задачи не найдены</p>';
            return;
        }

        filteredTasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = `task-item ${task.priority}-priority ${task.completed ? 'completed' : ''}`;
            
            taskElement.innerHTML = `
                <div class="task-header">
                    <div class="task-title">${task.title}</div>
                    <span class="task-priority priority-${task.priority}">
                        ${this.getPriorityText(task.priority)}
                    </span>
                </div>
                <div class="task-description">${task.description || 'Нет описания'}</div>
                <div class="task-footer">
                    <div class="task-tags">
                        ${task.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="task-actions">
                        <button class="btn-complete" onclick="taskManager.toggleComplete('${task.id}')">
                            ${task.completed ? '❌' : '✅'}
                        </button>
                        <button class="btn-delete" onclick="taskManager.deleteTask('${task.id}')">
                            🗑️
                        </button>
                    </div>
                </div>
                ${task.dueDate ? `<div style="margin-top: 8px; font-size: 0.8rem; color: #666;">
                    📅 ${new Date(task.dueDate).toLocaleDateString()}
                </div>` : ''}
            `;
            
            tasksList.appendChild(taskElement);
        });
    }

    getPriorityText(priority) {
        const texts = { high: 'Высокий', medium: 'Средний', low: 'Низкий' };
        return texts[priority];
    }

    renderCalendar() {
        const monthNames = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];

        document.getElementById('currentMonth').textContent = 
            `${monthNames[this.currentMonth]} ${this.currentYear}`;

        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const calendarGrid = document.getElementById('calendarGrid');
        calendarGrid.innerHTML = '';

        // Добавляем дни недели
        const weekDays = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
        weekDays.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.style.fontWeight = 'bold';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        });

        // Добавляем дни календаря
        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);

            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = currentDate.getDate();

            // Проверяем, есть ли задачи на эту дату
            const hasTasks = this.tasks.some(task => 
                task.dueDate && new Date(task.dueDate).toDateString() === currentDate.toDateString()
            );

            if (hasTasks) {
                dayElement.classList.add('has-tasks');
            }

            // Выделяем текущий день
            if (currentDate.toDateString() === new Date().toDateString()) {
                dayElement.style.background = '#667eea';
                dayElement.style.color = 'white';
            }

            // Непрозрачные дни текущего месяца
            if (currentDate.getMonth() !== this.currentMonth) {
                dayElement.style.opacity = '0.4';
            }

            calendarGrid.appendChild(dayElement);
        }
    }

    changeMonth(direction) {
        this.currentMonth += direction;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        } else if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.renderCalendar();
    }

    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const inProgressTasks = totalTasks - completedTasks;

        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        document.getElementById('inProgressTasks').textContent = inProgressTasks;
    }
}

// Функции AI-помощника (упрощенные)
function prioritizeTasks() {
    const uncompletedTasks = taskManager.tasks.filter(task => !task.completed);
    
    if (uncompletedTasks.length === 0) {
        alert('🎉 Все задачи выполнены!');
        return;
    }

    // Простая логика приоритизации
    uncompletedTasks.sort((a, b) => {
        const priorityWeights = { high: 3, medium: 2, low: 1 };
        return priorityWeights[b.priority] - priorityWeights[a.priority];
    });

    alert('✅ Задачи отсортированы по приоритету!');
    taskManager.renderTasks();
}

function generateDailyPlan() {
    const uncompletedTasks = taskManager.tasks.filter(task => !task.completed);
    
    if (uncompletedTasks.length === 0) {
        alert('🎉 Все задачи выполнены!');
        return;
    }

    const highPriorityTasks = uncompletedTasks.filter(task => task.priority === 'high');
    const mediumPriorityTasks = uncompletedTasks.filter(task => task.priority === 'medium');
    
    let plan = "📅 План на сегодня:\n\n";
    
    if (highPriorityTasks.length > 0) {
        plan += "🔴 Высокий приоритет:\n";
        highPriorityTasks.forEach(task => {
            plan += `• ${task.title}\n`;
        });
        plan += "\n";
    }
    
    if (mediumPriorityTasks.length > 0) {
        plan += "🟡 Средний приоритет:\n";
        mediumPriorityTasks.slice(0, 3).forEach(task => {
            plan += `• ${task.title}\n`;
        });
    }

    if (highPriorityTasks.length === 0 && mediumPriorityTasks.length === 0) {
        plan += "🟢 Можно взяться за задачи низкого приоритета";
    }

    alert(plan);
}

function filterTasks() {
    taskManager.renderTasks();
}

// Инициализация при загрузке страницы
let taskManager;

document.addEventListener('DOMContentLoaded', function() {
    taskManager = new TaskManager();

    // Обработчик формы
    document.getElementById('taskForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            priority: document.getElementById('taskPriority').value,
            dueDate: document.getElementById('taskDueDate').value,
            tags: document.getElementById('taskTags').value
        };

        taskManager.addTask(formData);
        
        // Очистка формы
        this.reset();
        document.getElementById('taskTitle').focus();
    });
});