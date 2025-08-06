// @ts-nocheck - Ignorer les conflits de types entre Jasmine et Cypress
import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService - Test de gestion des todos (ajout, suppression, mise à jour)', () => {
  let service: TodoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TodoService);

    // Nettoyer le localStorage avant chaque test
    localStorage.clear();
  });

  afterEach(() => {
    // Nettoyer le localStorage après chaque test
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Ajout de todos', () => {
    it('should add a new todo', () => {
      const todoText = 'Nouvelle tâche de test';

      // Ajouter une todo
      const addedTodo = service.addTodo(todoText);

      // Vérifier que la todo a été créée avec les bonnes propriétés
      expect(addedTodo).toBeDefined();
      expect(addedTodo.text).toBe(todoText);
      expect(addedTodo.completed).toBe(false);
      expect(addedTodo.id).toBeDefined();
      expect(addedTodo.createdAt).toBeInstanceOf(Date);

      // Vérifier que la todo est dans la liste
      const todos = service.getTodos();
      expect(todos.length).toBe(1);
      expect(todos[0]).toEqual(addedTodo);
    });

    it('should generate unique IDs for multiple todos', () => {
      const todo1 = service.addTodo('Première tâche');
      const todo2 = service.addTodo('Deuxième tâche');
      const todo3 = service.addTodo('Troisième tâche');

      // Vérifier que les IDs sont uniques
      expect(todo1.id).not.toBe(todo2.id);
      expect(todo2.id).not.toBe(todo3.id);
      expect(todo1.id).not.toBe(todo3.id);

      // Vérifier que tous les todos sont dans la liste
      const todos = service.getTodos();
      expect(todos.length).toBe(3);
    });

    it('should not add empty or whitespace-only todos', () => {
      // Essayer d'ajouter des todos vides ou avec seulement des espaces
      expect(() => service.addTodo('')).toThrowError('Le texte de la todo ne peut pas être vide');
      expect(() => service.addTodo('   ')).toThrowError('Le texte de la todo ne peut pas être vide');
      expect(() => service.addTodo('\t\n')).toThrowError('Le texte de la todo ne peut pas être vide');

      // Vérifier qu'aucune todo n'a été ajoutée
      const todos = service.getTodos();
      expect(todos.length).toBe(0);
    });
  });

  describe('Mise à jour de todos', () => {
    it('should update todo completion status', () => {
      // Ajouter une todo
      const todo = service.addTodo('Tâche à compléter');
      expect(todo.completed).toBe(false);

      // Marquer comme complétée
      const updatedTodo = service.updateTodo(todo.id, { completed: true });
      expect(updatedTodo.completed).toBe(true);

      // Vérifier dans la liste
      const todos = service.getTodos();
      expect(todos[0].completed).toBe(true);
    });

    it('should update todo text', () => {
      // Ajouter une todo
      const todo = service.addTodo('Texte original');

      // Modifier le texte
      const newText = 'Texte modifié';
      const updatedTodo = service.updateTodo(todo.id, { text: newText });
      expect(updatedTodo.text).toBe(newText);

      // Vérifier dans la liste
      const todos = service.getTodos();
      expect(todos[0].text).toBe(newText);
    });

    it('should throw error when updating non-existent todo', () => {
      expect(() => service.updateTodo('non-existent-id', { completed: true }))
        .toThrowError('Todo non trouvée');
    });
  });

  describe('Suppression de todos', () => {
    it('should delete a todo by ID', () => {
      // Ajouter quelques todos
      const todo1 = service.addTodo('Première tâche');
      const todo2 = service.addTodo('Deuxième tâche');
      const todo3 = service.addTodo('Troisième tâche');

      expect(service.getTodos().length).toBe(3);

      // Supprimer la deuxième todo
      service.deleteTodo(todo2.id);

      // Vérifier que la todo a été supprimée
      const todos = service.getTodos();
      expect(todos.length).toBe(2);
      expect(todos.find(t => t.id === todo2.id)).toBeUndefined();
      expect(todos.find(t => t.id === todo1.id)).toBeDefined();
      expect(todos.find(t => t.id === todo3.id)).toBeDefined();
    });

    it('should delete all completed todos', () => {
      // Ajouter des todos et en marquer certaines comme complétées
      const todo1 = service.addTodo('Tâche active 1');
      const todo2 = service.addTodo('Tâche complétée 1');
      const todo3 = service.addTodo('Tâche active 2');
      const todo4 = service.addTodo('Tâche complétée 2');

      service.updateTodo(todo2.id, { completed: true });
      service.updateTodo(todo4.id, { completed: true });

      expect(service.getTodos().length).toBe(4);

      // Supprimer toutes les todos complétées
      service.deleteCompletedTodos();

      // Vérifier que seules les todos actives restent
      const remainingTodos = service.getTodos();
      expect(remainingTodos.length).toBe(2);
      expect(remainingTodos.every(t => !t.completed)).toBe(true);
    });

    it('should throw error when deleting non-existent todo', () => {
      expect(() => service.deleteTodo('non-existent-id'))
        .toThrowError('Todo non trouvée');
    });
  });

  describe('Compteurs et statistiques', () => {
    beforeEach(() => {
      // Ajouter des todos de test avec différents états
      const todo1 = service.addTodo('Tâche active 1');
      const todo2 = service.addTodo('Tâche complétée 1');
      const todo3 = service.addTodo('Tâche active 2');
      const todo4 = service.addTodo('Tâche complétée 2');
      const todo5 = service.addTodo('Tâche active 3');

      service.updateTodo(todo2.id, { completed: true });
      service.updateTodo(todo4.id, { completed: true });
    });

    it('should count active todos correctly', () => {
      expect(service.getActiveTodosCount()).toBe(3);
    });

    it('should count completed todos correctly', () => {
      expect(service.getCompletedTodosCount()).toBe(2);
    });

    it('should count total todos correctly', () => {
      expect(service.getTotalTodosCount()).toBe(5);
    });

    it('should update counters when todos are modified', () => {
      // Marquer une todo active comme complétée
      const activeTodos = service.getTodos().filter(t => !t.completed);
      service.updateTodo(activeTodos[0].id, { completed: true });

      expect(service.getActiveTodosCount()).toBe(2);
      expect(service.getCompletedTodosCount()).toBe(3);
    });
  });

  describe('Persistance des données', () => {
    it('should persist todos in localStorage', () => {
      // Ajouter une todo
      service.addTodo('Tâche persistante');

      // Vérifier que les données sont dans localStorage
      const storedData = localStorage.getItem('todos');
      expect(storedData).toBeTruthy();

      const parsedData = JSON.parse(storedData!);
      expect(parsedData.length).toBe(1);
      expect(parsedData[0].text).toBe('Tâche persistante');
    });

    it('should load todos from localStorage on service initialization', () => {
      // Simuler des données existantes dans localStorage
      const existingTodos = [
        { id: '1', text: 'Tâche existante', completed: false, createdAt: new Date().toISOString() }
      ];
      localStorage.setItem('todos', JSON.stringify(existingTodos));

      // Créer une nouvelle instance du service
      const newService = new TodoService();

      // Vérifier que les todos ont été chargées
      const todos = newService.getTodos();
      expect(todos.length).toBe(1);
      expect(todos[0].text).toBe('Tâche existante');
    });
  });
});
