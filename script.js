function togglePopup() {
    const overlay = document.getElementById('popupOverlay');
    overlay.classList.toggle('show');
}

const sidebarLinks = document.querySelectorAll('.sidebar-links li a');

sidebarLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault(); 
        
        sidebarLinks.forEach(l => l.classList.remove('active'));
        
        this.classList.add('active');
    });
});

// Sistema de Gestión de Tareas
let tasks = [];
let editingTaskId = null;

// Cargar tareas del localStorage al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    const form = document.querySelector('.form-container');
    form.addEventListener('submit', handleSubmit);
    
    // Filtros
    document.getElementById('filterSubject')?.addEventListener('change', applyFilters);
    document.getElementById('filterPriority')?.addEventListener('change', applyFilters);
    document.getElementById('sortBy')?.addEventListener('change', applyFilters);
}

// Manejar envío del formulario
function handleSubmit(e) {
    e.preventDefault();
    
    const taskData = {
        id: editingTaskId || Date.now(),
        title: document.getElementById('title').value,
        subject: document.getElementById('school-subject').value,
        date: document.querySelector('input[name="date"]').value,
        priority: document.getElementById('priority').value,
        details: document.getElementById('details').value,
        status: 'Pendiente',
        createdAt: editingTaskId ? getTaskById(editingTaskId).createdAt : new Date().toISOString()
    };
    
    if (editingTaskId) {
        updateTask(taskData);
    } else {
        createTask(taskData);
    }
    
    togglePopup();
    resetForm();
}

// CRUD - Crear tarea
function createTask(taskData) {
    tasks.push(taskData);
    saveTasks();
    renderTasks();
    showNotification('Tarea creada exitosamente', 'success');
}

// CRUD - Leer tareas
function loadTasks() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// CRUD - Actualizar tarea
function updateTask(taskData) {
    const index = tasks.findIndex(t => t.id === taskData.id);
    if (index !== -1) {
        tasks[index] = taskData;
        saveTasks();
        renderTasks();
        showNotification('Tarea actualizada exitosamente', 'success');
    }
}

// CRUD - Eliminar tarea
function deleteTask(taskId) {
    if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        showNotification('Tarea eliminada exitosamente', 'success');
    }
}

// Guardar en localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Obtener tarea por ID
function getTaskById(id) {
    return tasks.find(t => t.id === id);
}

// Renderizar todas las tareas
function renderTasks() {
    const container = document.getElementById('tasksContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (tasks.length === 0) {
        container.innerHTML = '<div class="no-tasks">No hay tareas registradas. ¡Crea tu primera tarea!</div>';
        return;
    }
    
    const filteredTasks = getFilteredTasks();
    
    filteredTasks.forEach(task => {
        const card = createTaskCard(task);
        container.appendChild(card);
    });
}

// Crear tarjeta de tarea
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.setAttribute('data-priority', task.priority.toLowerCase());
    
    const priorityColors = {
        'Alta': '#dc3545',
        'Media': '#ffc107',
        'Baja': '#28a745'
    };
    
    const statusColors = {
        'Pendiente': '#6c757d',
        'Entregada': '#28a745',
        'Retrasada': '#dc3545'
    };
    
    // Verificar si está retrasada
    const taskDate = new Date(task.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (taskDate < today && task.status !== 'Entregada') {
        task.status = 'Retrasada';
    }
    
    card.innerHTML = `
        <div class="task-header">
            <div class="task-date">
                <i class="fa-solid fa-calendar-day"></i>
                <span>${formatDate(task.date)}</span>
            </div>
            <div class="task-actions">
                <button class="btn-action btn-edit" onclick="editTask(${task.id})" title="Editar">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="btn-action btn-delete" onclick="deleteTask(${task.id})" title="Eliminar">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </div>
        
        <div class="task-subject">${getSubjectName(task.subject)}</div>
        
        <h3 class="task-title">${task.title}</h3>
        
        <div class="task-badges">
            <span class="badge badge-priority" style="background-color: ${priorityColors[task.priority]}">
                ${task.priority}
            </span>
            <span class="badge badge-status" style="background-color: ${statusColors[task.status]}">
                ${task.status}
            </span>
        </div>
        
        <div class="task-description">
            <p class="description-short">${truncateText(task.details, 100)}</p>
            ${task.details.length > 100 ? '<button class="btn-see-more" onclick="showTaskDetails(' + task.id + ')">Ver más</button>' : ''}
        </div>
    `;
    
    return card;
}

// Editar tarea
function editTask(taskId) {
    const task = getTaskById(taskId);
    if (!task) return;
    
    editingTaskId = taskId;
    
    document.getElementById('title').value = task.title;
    document.getElementById('school-subject').value = task.subject;
    document.querySelector('input[name="date"]').value = task.date;
    document.getElementById('priority').value = task.priority;
    document.getElementById('details').value = task.details;
    
    document.querySelector('.popup-box h2').textContent = 'Editar tarea';
    document.querySelector('.btn-submit').textContent = 'Actualizar';
    
    togglePopup();
}

// Mostrar detalles completos de la tarea
function showTaskDetails(taskId) {
    const task = getTaskById(taskId);
    if (!task) return;
    
    const modal = document.getElementById('detailsModal');
    const modalContent = document.getElementById('modalContent');
    
    const priorityColors = {
        'Alta': '#dc3545',
        'Media': '#ffc107',
        'Baja': '#28a745'
    };
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>${task.title}</h2>
            <button class="btn-close-modal" onclick="closeDetailsModal()">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>
        <div class="modal-body">
            <div class="detail-row">
                <strong>Materia:</strong>
                <span>${getSubjectName(task.subject)}</span>
            </div>
            <div class="detail-row">
                <strong>Fecha de entrega:</strong>
                <span>${formatDate(task.date)}</span>
            </div>
            <div class="detail-row">
                <strong>Prioridad:</strong>
                <span class="badge badge-priority" style="background-color: ${priorityColors[task.priority]}">${task.priority}</span>
            </div>
            <div class="detail-row">
                <strong>Estado:</strong>
                <span>${task.status}</span>
            </div>
            <div class="detail-row">
                <strong>Detalles:</strong>
                <p class="detail-description">${task.details}</p>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-mark-completed" onclick="markAsCompleted(${task.id})">
                <i class="fa-solid fa-check"></i> Marcar como entregada
            </button>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Cerrar modal de detalles
function closeDetailsModal() {
    document.getElementById('detailsModal').style.display = 'none';
}

// Marcar como completada
function markAsCompleted(taskId) {
    const task = getTaskById(taskId);
    if (task) {
        task.status = 'Entregada';
        saveTasks();
        renderTasks();
        closeDetailsModal();
        showNotification('Tarea marcada como entregada', 'success');
    }
}

// Toggle popup
function togglePopup() {
    const popup = document.getElementById('popupOverlay');
    popup.classList.toggle('show');
    
    if (!popup.classList.contains('show')) {
        resetForm();
    }
}

// Resetear formulario
function resetForm() {
    document.querySelector('.form-container').reset();
    editingTaskId = null;
    document.querySelector('.popup-box h2').textContent = 'Agregar tarea';
    document.querySelector('.btn-submit').textContent = 'Enviar';
}

// Aplicar filtros
function applyFilters() {
    renderTasks();
}

// Obtener tareas filtradas
function getFilteredTasks() {
    let filtered = [...tasks];
    
    const subjectFilter = document.getElementById('filterSubject')?.value;
    const priorityFilter = document.getElementById('filterPriority')?.value;
    const sortBy = document.getElementById('sortBy')?.value;
    
    if (subjectFilter && subjectFilter !== 'all') {
        filtered = filtered.filter(t => t.subject === subjectFilter);
    }
    
    if (priorityFilter && priorityFilter !== 'all') {
        filtered = filtered.filter(t => t.priority === priorityFilter);
    }
    
    // Ordenar
    if (sortBy === 'date-asc') {
        filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'date-desc') {
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === 'priority') {
        const priorityOrder = { 'Alta': 1, 'Media': 2, 'Baja': 3 };
        filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    }
    
    return filtered;
}

// Utilidades
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
}

function truncateText(text, maxLength) {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

function getSubjectName(value) {
    const subjects = {
        'moral-civica': 'Moral y Cívica',
        'lengua-espanola': 'Lengua Española',
        'emprendimiento': 'Emprendimiento',
        'educacion-fisica': 'Educación Física',
        'matematicas': 'Matemáticas',
        'ingles': 'Inglés',
        'aleman': 'Alemán',
        'implementacion-aplicaciones-sistemas': 'Implementación y Aplicaciones Sistemas',
        'fisica': 'Física',
        'ciencias-sociales': 'Ciencias Sociales',
        'desarrollo-implementacion-soluciones-web': 'Desarrollo Implementación y Soluciones Web',
        'educacion-artistica': 'Educación Artística',
        'formacion-humana': 'Formación Humana'
    };
    return subjects[value] || value;
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fa-solid fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}