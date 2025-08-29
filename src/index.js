
function initApp() {
    const taskManager = new TaskManager();
    const projectManager = new ProjectManager();
    const storageManager = new StorageManager(taskManager, projectManager);
    const renderer = new Renderer(taskManager, storageManager);
    const eventManager = new EventManager(taskManager, projectManager, renderer);

    renderer.renderTasks();
    eventManager.updateProjectList();
}

class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) 
        || [];
    }

    addTask(taskText) {
        const task = {
            id:Date.now(),
            text: taskText,
            completed: false
        };
        this.tasks.push(task);
        this.saveTasks();
        return task;
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveTasks();
    }

    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
        }
    }

    clearCompletedTasks() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    getTasks() {
        return this.tasks;
    }
}

//Project Manager
class ProjectManager {
    constructor() {
        this.projects = JSON.parse(localStorage.getItem('projects'))
        || [];
    }

    addProject(projectName) {
        this.projects.push(projectName);
        this.saveProjects();
    }

    deleteProject() {
        const confirmation = 
        confirm('Are you sure you want to delete this project?');
        if (confirmation) {
            this.projects = [];
            this.saveProjects();
        }
    }

    saveProjects() {
        localStorage.setItem('projects', JSON.stringify(this.projects));
    }

    getProjects() {
        return this.projects;
    }
}

//Render
class Renderer {
    constructor(taskManager) {
        this.taskManager = taskManager;
    }

    renderTasks() {
        const todoList = document.querySelector('#todo-list');
        if (todoList) {
            todoList.innerHTML = '';
            const tasks = this.taskManager.getTasks();
            const remainingTasks = tasks.filter(task => !task.completed).length; 
            
            tasks.forEach(task => {
                const li = document.createElement('li');
                li.dataset.taskId = task.id;
                li.className = task.completed ? 'completed' : '';

                li.innerHTML = `
                <input type="checkbox" ${task.completed ? 'checked' : '' }>
                <span>${task.text}</span>
                <button class="delete-btn">x</button>
                `;

                todoList.appendChild(li);
            });

            const remainingTaskElement = document.querySelector('nav span');
            if (remainingTaskElement) {
                remainingTaskElement.textContent = `${remainingTasks} tasks remaining`;
            }
        }
    }
}

//Event Manager
class EventManager {
    constructor(taskManager, projectManager, renderer) {
        this.taskManager = taskManager;
        this.projectManager = projectManager;
        this.renderer = renderer;
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.addTaskEventListener();
        this.addProjectEventListener();
        this.setupTodoItemEvents();
        this.setupClearCompleted();
        this.setupDeleteProject();
    }

    addTaskEventListener() {
         const addTaskBtn = document.querySelector('.addBtn');
        const taskInput = document.querySelector
         ('input[type="text"][placeholder="Enter New Task"]');

         if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => this.addTask());
         }
         if (taskInput) {
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTask();
                }
            });
         }
    }

    addProjectEventListener(){
        const addProjectBtn = document.querySelector('.btn');
        const projectInput = document.querySelector('.addTask');

        if (addProjectBtn && projectInput) {
            addProjectBtn.addEventListener('click', () => {
                const projectName = projectInput.value.trim();
                if (projectName) {
                    this.projectManager.addProject(projectName);
                    projectInput.value = '';
                    this.projectManager.saveProjects();
                    this.updateProjectList();
                }
            });
        }
    }

    setupTodoItemEvents() {
        const todoList = document.querySelector('#todo-list');
        if (todoList) {
            todoList.addEventListener('click', (e) => 
            this.handleTodoItem(e));
        }
    }

    setupClearCompleted() {
        const clearCompleted = document.querySelector('.clear p:first-child');
        if (clearCompleted) {
            clearCompleted.addEventListener('click', () => {
                this.taskManager.clearCompletedTasks();
                this.renderer.renderTasks();
            });
        }
    }

    setupDeleteProject() {
        const deleteList = document.querySelector('.clear p:last-child');
        if (deleteList) {
            deleteList.addEventListener('click', () => {
                this.projectManager.deleteProject();
                this.updateProjectList();
            });
        }
    }

    handleTodoItem(e) {
        const todoItem = e.target.closest('li');
        if (!todoItem) return;

        const taskId = parseInt(todoItem.dataset.taskId);
        if (e.target.type === 'checkbox') {
            this.taskManager.toggleTaskCompletion(taskId);
            this.renderer.renderTasks();
        } else if (e.target.classList.contains('delete-btn')) {
            this.taskManager.deleteTask(taskId);
            this.renderer.renderTasks();
        }
    }

    addTask() {
        const taskInput = document.querySelector
        ('input[type="text"][placeholder="Enter New Task"]');
        if (taskInput) {
            const taskText = taskInput.value.trim();
            if (taskText) {
                this.taskManager.addTask(taskText);
                taskInput.value = '';
                this.renderer.renderTasks();
            }
        }
    }

    updateProjectList() {
        const projectList = document.querySelector('.task-list');
        if (projectList) {
            projectList.innerHTML = this.projectManager.getProjects()
                .map(project => `<li>${project}</li>`)
                .join('');            
        }
    }
}

class StorageManager {
    constructor(taskManager, projectManager) {
        this.taskManager = taskManager;
        this.projectManager = projectManager;
        this.loadSavedData();
    }

    loadSavedData() {
        this.taskManager.tasks = 
        JSON.parse(localStorage.getItem('tasks')) || [];
        this.projectManager.projects = 
        JSON.parse(localStorage.getItem('projects')) || [];
    }

    saveData() {
        this.taskManager.saveTasks();
        this.projectManager.saveProjects();
    }
}

document.addEventListener('DOMContentLoaded', initApp);

