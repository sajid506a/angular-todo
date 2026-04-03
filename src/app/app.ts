import { Component, signal, computed, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TodoService, TodoItem } from './todo.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private todoService = inject(TodoService);

  newTodoText = signal('');
  todos = signal<TodoItem[]>([]);
  filter = signal<'all' | 'active' | 'completed'>('all');
  loading = signal(true);

  filteredTodos = computed(() => {
    const allTodos = this.todos();
    const currentFilter = this.filter();
    switch (currentFilter) {
      case 'active':
        return allTodos.filter(t => !t.completed);
      case 'completed':
        return allTodos.filter(t => t.completed);
      default:
        return allTodos;
    }
  });

  activeCount = computed(() => this.todos().filter(t => !t.completed).length);
  completedCount = computed(() => this.todos().filter(t => t.completed).length);

  ngOnInit() {
    this.loadTodos();
  }

  loadTodos() {
    this.loading.set(true);
    this.todoService.getTodos().subscribe({
      next: (todos) => {
        this.todos.set(todos);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  addTodo() {
    const text = this.newTodoText().trim();
    if (!text) return;

    this.todoService.addTodo(text).subscribe({
      next: (todo) => {
        this.todos.update(items => [...items, todo]);
        this.newTodoText.set('');
      }
    });
  }

  toggleTodo(id: string) {
    const todo = this.todos().find(t => t._id === id);
    if (!todo) return;

    this.todoService.updateTodo(id, { completed: !todo.completed }).subscribe({
      next: (updated) => {
        this.todos.update(items =>
          items.map(t => t._id === id ? updated : t)
        );
      }
    });
  }

  deleteTodo(id: string) {
    this.todoService.deleteTodo(id).subscribe({
      next: () => {
        this.todos.update(items => items.filter(t => t._id !== id));
      }
    });
  }

  clearCompleted() {
    this.todoService.clearCompleted().subscribe({
      next: () => {
        this.todos.update(items => items.filter(t => !t.completed));
      }
    });
  }

  setFilter(filter: 'all' | 'active' | 'completed') {
    this.filter.set(filter);
  }
}
