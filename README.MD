# Sistema de Gestión de Tareas Académicas

Sistema web para gestionar tareas escolares con CRUD completo y persistencia en localStorage.

## Estructura del Proyecto

```
sistema-gestion-tareas/
│
├── index.html          # Estructura HTML
├── style.css           # Estilos CSS
├── script.js           # Lógica JavaScript
└── README.md           # Este archivo
```

## Estructura de Datos JSON

Las tareas se almacenan en localStorage como un array de objetos:

```json
[
  {
    "id": 1702845600000,
    "title": "Ensayo de Lengua Española",
    "subject": "lengua-espanola",
    "date": "2024-12-18",
    "priority": "Media",
    "details": "Redactar un ensayo argumentativo sobre literatura dominicana.",
    "status": "Pendiente",
    "createdAt": "2024-12-15T08:00:00.000Z"
  }
]
```

### Campos del JSON

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | Number | Identificador único (timestamp) |
| `title` | String | Título de la tarea |
| `subject` | String | Código de la materia |
| `date` | String | Fecha de entrega (YYYY-MM-DD) |
| `priority` | String | "Alta", "Media" o "Baja" |
| `details` | String | Descripción detallada |
| `status` | String | "Pendiente", "Entregada" o "Retrasada" |
| `createdAt` | String | Fecha de creación (ISO 8601) |


## PAGINA

https://w4nd3rr.github.io/Github-Page-ToDoList/
