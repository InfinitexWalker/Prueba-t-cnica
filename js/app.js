// --- VARIABLES Y SELECTORES ---
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const countLabel = document.getElementById('count-label');
const filterBtns = document.querySelectorAll('.filter-btn');

// Estado de la aplicación (Array de objetos)
// Intentamos leer de localStorage, si no hay nada, array vacío.
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all'; 

// --- FUNCIONES ---

// 1. Guardar en LocalStorage
const saveToLocal = () => {
    localStorage.setItem('todos', JSON.stringify(todos));
};

// 2. Renderizar (Dibujar) las tareas en el HTML
const renderTodos = () => {
    // Limpiar lista actual
    todoList.innerHTML = '';

    // Filtrar tareas según la selección actual
    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'pending') return !todo.completed;
        if (currentFilter === 'completed') return todo.completed;
        return true; // 'all'
    });

    // Generar HTML por cada tarea
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.classList.add('todo-item');
        if (todo.completed) li.classList.add('completed');

        // Usamos innerHTML con cuidado, pero es seguro aquí porque el texto
        // lo insertaremos de forma segura después o usando template strings controlados.
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} class="todo-check">
            <span class="todo-text">${todo.text}</span> <button class="btn-delete" aria-label="Eliminar tarea">🗑️</button>
        `;

        // Asignamos ID al elemento para identificarlo
        li.dataset.id = todo.id;
        
        todoList.appendChild(li);
    });

    updateCount();
};

// 3. Actualizar contador de pendientes
const updateCount = () => {
    const pendingCount = todos.filter(todo => !todo.completed).length;
    countLabel.textContent = `${pendingCount} tarea${pendingCount !== 1 ? 's' : ''} pendiente${pendingCount !== 1 ? 's' : ''}`;
};

// 4. Agregar Tarea
const addTodo = (e) => {
    e.preventDefault(); // Evitar recarga del formulario
    
    const text = todoInput.value.trim();
    
    // Validación: No tareas vacías
    if (text === '') return;

    const newTodo = {
        id: Date.now(), // ID único basado en timestamp
        text: text,
        completed: false
    };

    todos.push(newTodo);
    saveToLocal();
    renderTodos();
    
    todoInput.value = ''; // Limpiar input
};

// 5. Manejar clicks en la lista (Event Delegation)
// Esto es una buena práctica: un solo listener para toda la lista
const handleListClick = (e) => {
    const item = e.target.closest('li');
    if (!item) return;

    const id = Number(item.dataset.id);

    // Si click en Eliminar
    if (e.target.classList.contains('btn-delete')) {
        // Confirmación (Bonus)
        if (confirm('¿Estás seguro de eliminar esta tarea?')) {
            todos = todos.filter(todo => todo.id !== id);
            saveToLocal();
            renderTodos();
        }
    }
    
    // Si click en Checkbox o Texto (para marcar completado)
    else if (e.target.classList.contains('todo-check') || e.target.classList.contains('todo-text')) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveToLocal();
        renderTodos();
    }
};

// 6. Manejar Filtros
const handleFilter = (e) => {
    // Cambiar clase activa visualmente
    filterBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Actualizar estado del filtro
    currentFilter = e.target.dataset.filter;
    renderTodos();
};

// --- EVENT LISTENERS ---
document.addEventListener('DOMContentLoaded', renderTodos);
todoForm.addEventListener('submit', addTodo);
todoList.addEventListener('click', handleListClick);

// Listeners para los botones de filtro
filterBtns.forEach(btn => {
    btn.addEventListener('click', handleFilter);
});