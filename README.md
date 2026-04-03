## Project Overview

Angular 21 todo application with signals-based state management and MongoDB/JSON file backend storage.

## Commands

```bash
npm start          # Start Angular dev server (http://localhost:4200)
npm run build      # Build for production
npm run server    # Start API server (http://localhost:3000)
```

## Architecture

### Frontend (Angular 21)
- **Signals-based state**: All component state uses Angular signals (`signal()`, `computed()`)
- **TodoService**: HTTP service injected into components, handles all API communication
- **Single component**: `App` component handles all todo operations (add, toggle, delete, filter)

### Backend (Express + MongoDB/JSON)
- **Auto-fallback**: Server attempts MongoDB connection, falls back to `server/todos.json` if unavailable
- **REST API**: Standard CRUD endpoints at `/api/todos`
- **CORS enabled**: API accepts requests from any origin

### API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/todos` | Get all todos |
| POST | `/api/todos` | Create todo |
| PUT | `/api/todos/:id` | Update todo |
| DELETE | `/api/todos/:id` | Delete single todo |
| DELETE | `/api/todos` | Clear completed todos |

### Data Model
```typescript
interface TodoItem {
  _id: string;      // MongoDB ObjectId or generated string
  text: string;
  completed: boolean;
}
```
