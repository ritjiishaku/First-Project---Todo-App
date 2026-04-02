document.addEventListener('DOMContentLoaded', () => {
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('empty-state');
    const dateElement = document.getElementById('current-date');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Set Date
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    dateElement.textContent = new Date().toLocaleDateString('en-US', options);

    // Initial render
    renderTodos();

    // Event Listeners
    todoForm.addEventListener('submit', addTodo);
    
    // Event delegation for dynamically added elements
    todoList.addEventListener('click', handleTodoClick);

    // Filter Listeners
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set filter and render
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function addTodo(e) {
        e.preventDefault();
        
        const text = todoInput.value.trim();
        if (!text) return;

        const newTodo = {
            id: Date.now().toString(),
            text: text,
            completed: false
        };

        todos.unshift(newTodo);
        saveTodos();
        
        todoInput.value = '';
        renderTodos();
    }

    function handleTodoClick(e) {
        // Toggle complete
        if (e.target.closest('.checkbox-container')) {
            const li = e.target.closest('.todo-item');
            const id = li.dataset.id;
            toggleTodo(id);
        }
        
        // Delete
        if (e.target.closest('.delete-btn')) {
            const li = e.target.closest('.todo-item');
            const id = li.dataset.id;
            
            // Add slide out animation
            li.style.animation = 'slideOut 0.3s ease-in forwards';
            
            setTimeout(() => {
                deleteTodo(id);
            }, 300);
        }
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodos() {
        // Filter logic
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        // Handle empty state
        if (filteredTodos.length === 0) {
            todoList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        // Render HTML
        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <div class="todo-content">
                    <label class="checkbox-container">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <span class="todo-text" title="${todo.text}">${todo.text}</span>
                </div>
                <button class="delete-btn" aria-label="Delete todo">
                    <i class="fas fa-trash"></i>
                </button>
            </li>
        `).join('');
    }
});
