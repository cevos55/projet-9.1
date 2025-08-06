import { Pipe, PipeTransform } from '@angular/core';
import { Todo, TodoFilter } from '../models/todo.interface';

/**
 * Pipe pour filtrer les todos selon leur statut
 */
@Pipe({
  name: 'filterTodos',
  standalone: true,
  pure: true
})
export class FilterTodosPipe implements PipeTransform {

  /**
   * Filtre les todos selon le filtre spécifié
   * @param todos - Liste des todos à filtrer
   * @param filter - Type de filtre à appliquer ('all', 'active', 'completed')
   * @returns Liste filtrée des todos
   */
  transform(todos: Todo[] | null, filter: TodoFilter): Todo[] {
    // Gestion des cas où todos est null ou undefined
    if (!todos) {
      return [];
    }

    // Gestion des cas où le filtre est invalide
    if (!filter || !['all', 'active', 'completed'].includes(filter)) {
      return todos;
    }

    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);

      case 'completed':
        return todos.filter(todo => todo.completed);

      case 'all':
      default:
        return todos;
    }
  }
}
