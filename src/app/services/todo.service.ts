import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Todo, TodoUpdate, TodoStats } from '../models/todo.interface';
import { IdGenerator } from '../utils/id-generator';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private readonly STORAGE_KEY = 'todos';
  private todosSubject = new BehaviorSubject<Todo[]>([]);

  /** Observable des todos pour les composants */
  public todos$ = this.todosSubject.asObservable();

  constructor() {
    this.loadTodosFromStorage();
  }

  /**
   * Récupère toutes les todos
   */
  getTodos(): Todo[] {
    return this.todosSubject.value;
  }

  /**
   * Ajoute une nouvelle todo
   */
  addTodo(text: string): Todo {
    const trimmedText = text.trim();

    if (!trimmedText) {
      throw new Error('Le texte de la todo ne peut pas être vide');
    }

    if (trimmedText.length > 200) {
      throw new Error('Le texte de la todo est trop long (maximum 200 caractères)');
    }

    const newTodo: Todo = {
      id: IdGenerator.generateUniqueId(),
      text: trimmedText,
      completed: false,
      createdAt: new Date()
    };

    const currentTodos = this.getTodos();
    const updatedTodos = [...currentTodos, newTodo];

    this.updateTodos(updatedTodos);
    return newTodo;
  }

  /**
   * Met à jour une todo existante
   */
  updateTodo(id: string, update: TodoUpdate): Todo {
    const currentTodos = this.getTodos();
    const todoIndex = currentTodos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
      throw new Error('Todo non trouvée');
    }

    const updatedTodo = {
      ...currentTodos[todoIndex],
      ...update
    };

    const updatedTodos = [...currentTodos];
    updatedTodos[todoIndex] = updatedTodo;

    this.updateTodos(updatedTodos);
    return updatedTodo;
  }

  /**
   * Supprime une todo
   */
  deleteTodo(id: string): void {
    const currentTodos = this.getTodos();
    const todoExists = currentTodos.some(todo => todo.id === id);

    if (!todoExists) {
      throw new Error('Todo non trouvée');
    }

    const updatedTodos = currentTodos.filter(todo => todo.id !== id);
    this.updateTodos(updatedTodos);
  }

  /**
   * Supprime toutes les todos complétées
   */
  deleteCompletedTodos(): void {
    const currentTodos = this.getTodos();
    const updatedTodos = currentTodos.filter(todo => !todo.completed);
    this.updateTodos(updatedTodos);
  }

  /**
   * Marque toutes les todos comme complétées ou non
   */
  toggleAllTodos(completed: boolean): void {
    const currentTodos = this.getTodos();
    const updatedTodos = currentTodos.map(todo => ({
      ...todo,
      completed
    }));
    this.updateTodos(updatedTodos);
  }

  /**
   * Compte le nombre de todos actives
   */
  getActiveTodosCount(): number {
    return this.getTodos().filter(todo => !todo.completed).length;
  }

  /**
   * Compte le nombre de todos complétées
   */
  getCompletedTodosCount(): number {
    return this.getTodos().filter(todo => todo.completed).length;
  }

  /**
   * Compte le nombre total de todos
   */
  getTotalTodosCount(): number {
    return this.getTodos().length;
  }

  /**
   * Récupère les statistiques des todos
   */
  getStats(): TodoStats {
    const todos = this.getTodos();
    return {
      total: todos.length,
      active: todos.filter(t => !t.completed).length,
      completed: todos.filter(t => t.completed).length
    };
  }

  /**
   * Met à jour la liste des todos et persiste en localStorage
   */
  private updateTodos(todos: Todo[]): void {
    this.todosSubject.next(todos);
    this.saveTodosToStorage(todos);
  }

  /**
   * Sauvegarde les todos dans localStorage
   */
  private saveTodosToStorage(todos: Todo[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des todos:', error);
    }
  }

  /**
   * Charge les todos depuis localStorage
   */
  private loadTodosFromStorage(): void {
    try {
      const storedTodos = localStorage.getItem(this.STORAGE_KEY);
      if (storedTodos) {
        const todos: Todo[] = JSON.parse(storedTodos).map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt)
        }));
        this.todosSubject.next(todos);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des todos:', error);
      this.todosSubject.next([]);
    }
  }
}
