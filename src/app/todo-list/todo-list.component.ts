import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { TodoService } from '../services/todo.service';
import { FilterTodosPipe } from '../pipes/filter-todos.pipe';
import { Todo, TodoFilter } from '../models/todo.interface';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule, FilterTodosPipe],
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css'
})
export class TodoListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Propriétés pour les todos
  todos: Todo[] = [];
  currentFilter: TodoFilter = 'all';

  // Propriétés pour le formulaire
  newTodoText = '';
  isLoading = false;
  errorMessage = '';

  // Propriétés pour les statistiques
  activeTodosCount = 0;
  completedTodosCount = 0;
  totalTodosCount = 0;

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    // S'abonner aux changements de todos
    this.todoService.todos$
      .pipe(takeUntil(this.destroy$))
      .subscribe(todos => {
        this.todos = todos;
        this.updateStats();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Ajoute une nouvelle todo
   */
  addTodo(): void {
    if (this.isLoading) return;

    const text = this.newTodoText.trim();

    // Validation côté client
    if (!text) {
      this.showError('Le texte de la tâche ne peut pas être vide');
      this.newTodoText = ''; // Vider l'input même en cas d'erreur
      return;
    }

    if (text.length > 200) {
      this.showError('Le texte de la tâche est trop long (maximum 200 caractères)');
      return;
    }

    // Vérifier les caractères dangereux
    if (this.containsDangerousCharacters(text)) {
      this.showError('Caractères non autorisés détectés');
      return;
    }

    this.isLoading = true;
    this.clearError();

    try {
      this.todoService.addTodo(text);
      this.newTodoText = '';
    } catch (error) {
      this.showError(error instanceof Error ? error.message : 'Erreur lors de l\'ajout de la tâche');
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Met à jour le statut d'une todo
   */
  toggleTodo(todo: Todo): void {
    try {
      this.todoService.updateTodo(todo.id, { completed: !todo.completed });
    } catch (error) {
      this.showError('Erreur lors de la mise à jour de la tâche');
    }
  }

  /**
   * Supprime une todo
   */
  deleteTodo(todo: Todo): void {
    try {
      this.todoService.deleteTodo(todo.id);
    } catch (error) {
      this.showError('Erreur lors de la suppression de la tâche');
    }
  }

  /**
   * Change le filtre actuel
   */
  setFilter(filter: TodoFilter): void {
    this.currentFilter = filter;
  }

  /**
   * Marque toutes les todos comme complétées/non complétées
   */
  toggleAllTodos(): void {
    const allCompleted = this.activeTodosCount === 0;
    this.todoService.toggleAllTodos(!allCompleted);
  }

  /**
   * Supprime toutes les todos complétées
   */
  clearCompleted(): void {
    this.todoService.deleteCompletedTodos();
  }

  /**
   * Met à jour les statistiques
   */
  private updateStats(): void {
    this.activeTodosCount = this.todoService.getActiveTodosCount();
    this.completedTodosCount = this.todoService.getCompletedTodosCount();
    this.totalTodosCount = this.todoService.getTotalTodosCount();
  }

  /**
   * Affiche un message d'erreur
   */
  private showError(message: string): void {
    this.errorMessage = message;
    // Effacer l'erreur après 5 secondes
    setTimeout(() => this.clearError(), 5000);
  }

  /**
   * Efface le message d'erreur
   */
  private clearError(): void {
    this.errorMessage = '';
  }

  /**
   * Vérifie si le texte contient des caractères dangereux
   */
  private containsDangerousCharacters(text: string): boolean {
    const dangerousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i
    ];

    return dangerousPatterns.some(pattern => pattern.test(text));
  }

  /**
   * Gère l'événement keydown sur l'input
   */
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.addTodo();
    } else if (this.errorMessage) {
      // Effacer l'erreur quand l'utilisateur commence à taper
      this.clearError();
    }
  }

  /**
   * Calcule le nombre de caractères restants
   */
  get remainingCharacters(): number {
    return 200 - this.newTodoText.length;
  }

  /**
   * Indique si on approche de la limite de caractères
   */
  get isApproachingLimit(): boolean {
    return this.remainingCharacters <= 20;
  }

  /**
   * Indique si on a atteint la limite de caractères
   */
  get isAtLimit(): boolean {
    return this.remainingCharacters <= 0;
  }

  /**
   * Fonction de tracking pour ngFor pour optimiser les performances
   */
  trackByTodoId(index: number, todo: Todo): string {
    return todo.id;
  }
}
