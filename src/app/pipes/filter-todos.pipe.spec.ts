// @ts-nocheck - Ignorer les conflits de types entre Jasmine et Cypress
import { FilterTodosPipe } from './filter-todos.pipe';

describe('FilterTodosPipe - Test de filtrage par statut', () => {
  let pipe: FilterTodosPipe;

  // Données de test
  const mockTodos = [
    { id: '1', text: 'Tâche active 1', completed: false, createdAt: new Date() },
    { id: '2', text: 'Tâche complétée 1', completed: true, createdAt: new Date() },
    { id: '3', text: 'Tâche active 2', completed: false, createdAt: new Date() },
    { id: '4', text: 'Tâche complétée 2', completed: true, createdAt: new Date() },
    { id: '5', text: 'Tâche active 3', completed: false, createdAt: new Date() }
  ];

  beforeEach(() => {
    pipe = new FilterTodosPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('Filtrage par statut', () => {
    it('should return all todos when filter is "all"', () => {
      const result = pipe.transform(mockTodos, 'all');

      expect(result.length).toBe(5);
      expect(result).toEqual(mockTodos);
    });

    it('should return only active todos when filter is "active"', () => {
      const result = pipe.transform(mockTodos, 'active');

      expect(result.length).toBe(3);
      expect(result.every(todo => !todo.completed)).toBe(true);
      expect(result.map(t => t.text)).toEqual([
        'Tâche active 1',
        'Tâche active 2',
        'Tâche active 3'
      ]);
    });

    it('should return only completed todos when filter is "completed"', () => {
      const result = pipe.transform(mockTodos, 'completed');

      expect(result.length).toBe(2);
      expect(result.every(todo => todo.completed)).toBe(true);
      expect(result.map(t => t.text)).toEqual([
        'Tâche complétée 1',
        'Tâche complétée 2'
      ]);
    });
  });

  describe('Gestion des cas limites', () => {
    it('should handle empty array', () => {
      const result = pipe.transform([], 'all');
      expect(result).toEqual([]);
    });

    it('should handle null or undefined input', () => {
      expect(pipe.transform(null as any, 'all')).toEqual([]);
      expect(pipe.transform(undefined as any, 'all')).toEqual([]);
    });

    it('should handle invalid filter values', () => {
      // Avec un filtre invalide, devrait retourner tous les todos
      const result = pipe.transform(mockTodos, 'invalid' as any);
      expect(result).toEqual(mockTodos);
    });

    it('should handle array with only active todos', () => {
      const activeTodos = mockTodos.filter(t => !t.completed);

      const allResult = pipe.transform(activeTodos, 'all');
      expect(allResult.length).toBe(3);

      const activeResult = pipe.transform(activeTodos, 'active');
      expect(activeResult.length).toBe(3);

      const completedResult = pipe.transform(activeTodos, 'completed');
      expect(completedResult.length).toBe(0);
    });

    it('should handle array with only completed todos', () => {
      const completedTodos = mockTodos.filter(t => t.completed);

      const allResult = pipe.transform(completedTodos, 'all');
      expect(allResult.length).toBe(2);

      const activeResult = pipe.transform(completedTodos, 'active');
      expect(activeResult.length).toBe(0);

      const completedResult = pipe.transform(completedTodos, 'completed');
      expect(completedResult.length).toBe(2);
    });
  });

  describe('Performance et immutabilité', () => {
    it('should not modify the original array', () => {
      const originalTodos = [...mockTodos];
      const result = pipe.transform(mockTodos, 'active');

      // Vérifier que l'array original n'a pas été modifié
      expect(mockTodos).toEqual(originalTodos);
      expect(result).not.toBe(mockTodos); // Différente référence
    });

    it('should return the same result for the same input', () => {
      const result1 = pipe.transform(mockTodos, 'active');
      const result2 = pipe.transform(mockTodos, 'active');

      expect(result1).toEqual(result2);
    });

    it('should handle large arrays efficiently', () => {
      // Créer un grand array de todos
      const largeTodosArray = Array.from({ length: 1000 }, (_, index) => ({
        id: index.toString(),
        text: `Tâche ${index}`,
        completed: index % 2 === 0, // Alterner entre complété et actif
        createdAt: new Date()
      }));

      const startTime = performance.now();
      const result = pipe.transform(largeTodosArray, 'active');
      const endTime = performance.now();

      // Vérifier que le filtrage est rapide (moins de 10ms)
      expect(endTime - startTime).toBeLessThan(10);
      expect(result.length).toBe(500); // La moitié devrait être active
    });
  });

  describe('Types de filtres supportés', () => {
    it('should support all valid filter types', () => {
      const validFilters: Array<'all' | 'active' | 'completed'> = ['all', 'active', 'completed'];

      validFilters.forEach(filter => {
        expect(() => pipe.transform(mockTodos, filter)).not.toThrow();
      });
    });

    it('should maintain correct typing', () => {
      const result = pipe.transform(mockTodos, 'active');

      // Vérifier que le résultat a le bon type
      expect(Array.isArray(result)).toBe(true);
      if (result.length > 0) {
        expect(result[0].id).toBeDefined();
        expect(result[0].text).toBeDefined();
        expect(typeof result[0].completed).toBe('boolean');
        expect(result[0].createdAt).toBeInstanceOf(Date);
      }
    });
  });
});
