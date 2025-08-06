/// <reference types="cypress" />

// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Déclaration des types pour TypeScript
declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Commande personnalisée pour ajouter une nouvelle todo
       * @param todoText - Le texte de la todo à ajouter
       */
      addTodo(todoText: string): Chainable<Element>
      
      /**
       * Commande personnalisée pour marquer une todo comme complétée
       * @param todoText - Le texte de la todo à marquer
       */
      completeTodo(todoText: string): Chainable<Element>
      
      /**
       * Commande personnalisée pour supprimer une todo
       * @param todoText - Le texte de la todo à supprimer
       */
      deleteTodo(todoText: string): Chainable<Element>
      
      /**
       * Commande personnalisée pour filtrer les todos
       * @param filter - Le type de filtre ('all', 'active', 'completed')
       */
      filterTodos(filter: 'all' | 'active' | 'completed'): Chainable<Element>
    }
  }
}

// Commande pour ajouter une nouvelle todo
Cypress.Commands.add('addTodo', (todoText: string) => {
  cy.get('[data-cy="todo-input"]')
    .type(todoText)
    .type('{enter}')
})

// Commande pour marquer une todo comme complétée
Cypress.Commands.add('completeTodo', (todoText: string) => {
  cy.contains('[data-cy="todo-item"]', todoText)
    .find('[data-cy="todo-checkbox"]')
    .click()
})

// Commande pour supprimer une todo
Cypress.Commands.add('deleteTodo', (todoText: string) => {
  cy.contains('[data-cy="todo-item"]', todoText)
    .find('[data-cy="delete-button"]')
    .click()
})

// Commande pour filtrer les todos
Cypress.Commands.add('filterTodos', (filter: 'all' | 'active' | 'completed') => {
  cy.get(`[data-cy="filter-${filter}"]`).click()
})

// Exemple d'autres commandes utiles

// Commande pour attendre qu'un élément soit visible
Cypress.Commands.add('waitForElement', (selector: string, timeout = 10000) => {
  cy.get(selector, { timeout }).should('be.visible')
})

// Commande pour vérifier le nombre de todos
Cypress.Commands.add('checkTodoCount', (count: number) => {
  cy.get('[data-cy="todo-item"]').should('have.length', count)
})

export {}
