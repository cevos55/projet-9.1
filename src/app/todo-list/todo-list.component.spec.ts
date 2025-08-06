// @ts-nocheck - Ignorer les conflits de types entre Jasmine et Cypress
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { TodoListComponent } from './todo-list.component';
import { TodoService } from '../services/todo.service';
import { FilterTodosPipe } from '../pipes/filter-todos.pipe';

describe('TodoListComponent - Test d\'affichage de la liste de todos', () => {
  let component: TodoListComponent;
  let fixture: ComponentFixture<TodoListComponent>;
  let todoService: jasmine.SpyObj<TodoService>;
  let compiled: HTMLElement;

  // Données de test
  const mockTodos = [
    { id: '1', text: 'Apprendre Angular', completed: false, createdAt: new Date() },
    { id: '2', text: 'Écrire des tests', completed: true, createdAt: new Date() },
    { id: '3', text: 'Déployer l\'application', completed: false, createdAt: new Date() }
  ];

  beforeEach(async () => {
    // Créer un spy pour le service TodoService avec l'observable
    const todosSubject = new BehaviorSubject(mockTodos);
    const todoServiceSpy = jasmine.createSpyObj('TodoService', [
      'getTodos', 'addTodo', 'updateTodo', 'deleteTodo', 'getActiveTodosCount', 'getCompletedTodosCount', 'getTotalTodosCount'
    ], {
      todos$: todosSubject.asObservable()
    });

    await TestBed.configureTestingModule({
      imports: [TodoListComponent, FilterTodosPipe],
      providers: [
        { provide: TodoService, useValue: todoServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TodoListComponent);
    component = fixture.componentInstance;
    todoService = TestBed.inject(TodoService) as jasmine.SpyObj<TodoService>;
    compiled = fixture.nativeElement;

    // Configuration des valeurs de retour par défaut
    todoService.getTodos.and.returnValue(mockTodos);
    todoService.getActiveTodosCount.and.returnValue(2);
    todoService.getCompletedTodosCount.and.returnValue(1);
    todoService.getTotalTodosCount.and.returnValue(3);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display all todos on initialization', async () => {
    // je Déclenche la détection de changements
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    //je  Vérifie que tous les todos sont affichés
    const todoElements = compiled.querySelectorAll('[data-cy="todo-item"]');
    expect(todoElements.length).toBe(3);

    // je Vérifie le contenu des todos
    expect(compiled.textContent).toContain('Apprendre Angular');
    expect(compiled.textContent).toContain('Écrire des tests');
    expect(compiled.textContent).toContain('Déployer l\'application');
  });

  it('should display correct todo states (completed/active)', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const todoElements = compiled.querySelectorAll('[data-cy="todo-item"]');

    // je Vérifie que la todo complétée a la classe appropriée
    const completedTodo = Array.from(todoElements).find(el =>
      el.textContent?.includes('Écrire des tests')
    );
    expect(completedTodo).toHaveClass('completed');

    // je Vérifie que les todos actives n'ont pas la classe completed
    const activeTodos = Array.from(todoElements).filter(el =>
      !el.textContent?.includes('Écrire des tests')
    );
    activeTodos.forEach(todo => {
      expect(todo).not.toHaveClass('completed');
    });
  });

  it('should display correct counters', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // je Vérifie le compteur de todos actives
    const activeCountElement = compiled.querySelector('[data-cy="active-count"]');
    expect(activeCountElement?.textContent).toContain('2');

    // je Vérifie le compteur de todos complétées
    const completedCountElement = compiled.querySelector('[data-cy="completed-count"]');
    expect(completedCountElement?.textContent).toContain('1');
  });

  it('should handle empty todo list', async () => {
    // je Modifie le comportement du service existant pour simuler une liste vide
    (todoService as any).todos$ = new BehaviorSubject([]).asObservable();
    todoService.getTodos.and.returnValue([]);
    todoService.getActiveTodosCount.and.returnValue(0);
    todoService.getCompletedTodosCount.and.returnValue(0);
    todoService.getTotalTodosCount.and.returnValue(0);

    // je Recrée le composant pour prendre en compte les nouveaux mocks
    fixture = TestBed.createComponent(TodoListComponent);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // je Vérifie qu'aucun todo n'est affiché
    const todoElements = compiled.querySelectorAll('[data-cy="todo-item"]');
    expect(todoElements.length).toBe(0);

    // je Vérifie le message pour liste vide
    const emptyMessage = compiled.querySelector('[data-cy="empty-message"]');
    expect(emptyMessage?.textContent).toContain('Aucune tâche pour le moment');
  });

  it('should call service methods when interacting with todos', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // je Simule l'ajout d'une todo
    component.newTodoText = 'Nouvelle tâche';
    component.addTodo();

    expect(todoService.addTodo).toHaveBeenCalledWith('Nouvelle tâche');

    // je Simule la mise à jour d'une todo
    const mockTodo = mockTodos[0];
    component.toggleTodo(mockTodo);

    expect(todoService.updateTodo).toHaveBeenCalledWith(mockTodo.id, { completed: !mockTodo.completed });

    // je Simule la suppression d'une todo
    component.deleteTodo(mockTodo);

    expect(todoService.deleteTodo).toHaveBeenCalledWith(mockTodo.id);
  });
});
