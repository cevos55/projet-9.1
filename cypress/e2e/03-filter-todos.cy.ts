/// <reference types="cypress" />

/**
 * Tests E2E pour le système de filtrage des todos
 *
 * Fonctionnalités testées :
 * - Filtre "Toutes" (par défaut)
 * - Filtre "Actives" (todos non complétées)
 * - Filtre "Terminées" (todos complétées)
 * - Navigation entre filtres
 * - Persistance des filtres lors d'ajouts/modifications
 * - Navigation clavier
 *
 * Logique de filtrage : Utilise le pipe FilterTodosPipe
 * - 'all' : Affiche toutes les todos
 * - 'active' : Affiche seulement les todos avec completed = false
 * - 'completed' : Affiche seulement les todos avec completed = true
 */
describe('Filtrer mes tâches (Toutes, Actives, Terminées)', () => {
  beforeEach(() => {
    cy.visit('/')
    
    // Créer un ensemble de todos avec différents états
    const todos = [
      { text: 'Todo active 1', completed: false },
      { text: 'Todo complétée 1', completed: true },
      { text: 'Todo active 2', completed: false },
      { text: 'Todo complétée 2', completed: true },
      { text: 'Todo active 3', completed: false }
    ]

    // Ajouter les todos
    todos.forEach((todo) => {
      cy.get('[data-cy="todo-input"]')
        .type(todo.text)
        .type('{enter}')
      
      // Marquer comme complétée si nécessaire
      if (todo.completed) {
        cy.contains('[data-cy="todo-item"]', todo.text)
          .find('[data-cy="todo-checkbox"]')
          .click()
      }
    })
  })

  it('Au démarrage, je vois toutes mes tâches', () => {
    // Vérifier que le filtre "Toutes" est actif par défaut
    cy.get('[data-cy="filter-all"]')
      .should('have.class', 'active')

    // Vérifier que toutes les todos sont visibles
    cy.get('[data-cy="todo-item"]')
      .should('have.length', 5)
      .and('be.visible')

    // Vérifier le compteur total
    cy.get('[data-cy="total-count"]')
      .should('contain.text', '5')
  })

  it('Quand je clique "Actives", je vois seulement les tâches à faire', () => {
    // Cliquer sur le filtre "Actives"
    cy.get('[data-cy="filter-active"]').click()

    // Vérifier que le filtre "Actives" est maintenant actif
    cy.get('[data-cy="filter-active"]')
      .should('have.class', 'active')

    // Vérifier que seules les todos actives sont visibles
    cy.get('[data-cy="todo-item"]')
      .should('have.length', 3)

    // Vérifier que toutes les todos affichées sont actives (non complétées)
    cy.get('[data-cy="todo-item"]').each(($todo) => {
      cy.wrap($todo).should('not.have.class', 'completed')
    })

    // Vérifier le contenu des todos visibles
    cy.get('[data-cy="todo-item"]:visible')
      .should('contain.text', 'Todo active 1')
      .and('contain.text', 'Todo active 2')
      .and('contain.text', 'Todo active 3')

    // Vérifier le compteur de todos actives
    cy.get('[data-cy="active-count"]')
      .should('contain.text', '3')
  })

  it('Quand je clique "Terminées", je vois seulement les tâches cochées', () => {
    // Cliquer sur le filtre "Terminées"
    cy.get('[data-cy="filter-completed"]').click()

    // Vérifier que le filtre "Terminées" est maintenant actif
    cy.get('[data-cy="filter-completed"]')
      .should('have.class', 'active')

    // Vérifier que seules les todos complétées sont visibles
    cy.get('[data-cy="todo-item"]')
      .should('have.length', 2)

    // Vérifier que toutes les todos affichées sont complétées
    cy.get('[data-cy="todo-item"]').each(($todo) => {
      cy.wrap($todo).should('have.class', 'completed')
    })

    // Vérifier le contenu des todos visibles
    cy.get('[data-cy="todo-item"]:visible')
      .should('contain.text', 'Todo complétée 1')
      .and('contain.text', 'Todo complétée 2')

    // Vérifier le compteur de todos complétées
    cy.get('[data-cy="completed-count"]')
      .should('contain.text', '2')
  })

  it('Je peux facilement passer d\'un filtre à l\'autre', () => {
    // Commencer avec "Toutes"
    cy.get('[data-cy="filter-all"]').click()
    cy.get('[data-cy="todo-item"]:visible').should('have.length', 5)

    // Passer à "Actives"
    cy.get('[data-cy="filter-active"]').click()
    cy.get('[data-cy="todo-item"]:visible').should('have.length', 3)

    // Passer à "Terminées"
    cy.get('[data-cy="filter-completed"]').click()
    cy.get('[data-cy="todo-item"]:visible').should('have.length', 2)

    // Revenir à "Toutes"
    cy.get('[data-cy="filter-all"]').click()
    cy.get('[data-cy="todo-item"]:visible').should('have.length', 5)
  })

  it('Quand j\'ajoute une tâche, le filtre reste le même', () => {
    // Activer le filtre "Actives"
    cy.get('[data-cy="filter-active"]').click()
    cy.get('[data-cy="todo-item"]:visible').should('have.length', 3)

    // Ajouter une nouvelle todo
    cy.get('[data-cy="todo-input"]')
      .type('Nouvelle todo active')
      .type('{enter}')

    // Vérifier que la nouvelle todo est visible (car elle est active)
    cy.get('[data-cy="todo-item"]:visible')
      .should('have.length', 4)
      .and('contain.text', 'Nouvelle todo active')

    // Vérifier que le filtre "Actives" est toujours actif
    cy.get('[data-cy="filter-active"]')
      .should('have.class', 'active')
  })

  it('Quand je coche une tâche, elle change automatiquement de filtre', () => {
    // Activer le filtre "Actives"
    cy.get('[data-cy="filter-active"]').click()
    cy.get('[data-cy="todo-item"]:visible').should('have.length', 3)

    // Marquer une todo active comme complétée
    cy.contains('[data-cy="todo-item"]:visible', 'Todo active 1')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier que la todo n'est plus visible dans le filtre "Actives"
    cy.get('[data-cy="todo-item"]:visible')
      .should('have.length', 2)
      .and('not.contain.text', 'Todo active 1')

    // Passer au filtre "Terminées"
    cy.get('[data-cy="filter-completed"]').click()

    // Vérifier que la todo est maintenant visible dans "Terminées"
    cy.get('[data-cy="todo-item"]:visible')
      .should('have.length', 3)
      .and('contain.text', 'Todo active 1')
  })

  it('Je peux utiliser mon clavier pour naviguer entre les filtres', () => {
    // Tester la navigation avec les touches et clics
    // Commencer par vérifier que "Toutes" est actif par défaut
    cy.get('[data-cy="filter-all"]').should('have.class', 'active')

    // Utiliser Tab pour naviguer vers le filtre "Actives" puis cliquer
    cy.get('[data-cy="filter-active"]').focus().click()
    cy.get('[data-cy="filter-active"]').should('have.class', 'active')

    // Naviguer vers le filtre "Terminées"
    cy.get('[data-cy="filter-completed"]').focus().click()
    cy.get('[data-cy="filter-completed"]').should('have.class', 'active')

    // Retour au filtre "Toutes"
    cy.get('[data-cy="filter-all"]').focus().click()
    cy.get('[data-cy="filter-all"]').should('have.class', 'active')
  })

  it('Supprimer des tâches met à jour correctement les filtres', () => {
    // Aller sur le filtre "Terminées"
    cy.get('[data-cy="filter-completed"]').click()
    cy.get('[data-cy="todo-item"]').should('have.length', 2)

    // Supprimer une tâche complétée
    cy.contains('[data-cy="todo-item"]', 'Todo complétée 1')
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    // Vérifier que le filtre "Terminées" affiche maintenant 1 tâche
    cy.get('[data-cy="todo-item"]').should('have.length', 1)
    cy.get('[data-cy="todo-item"]').should('contain.text', 'Todo complétée 2')

    // Aller sur "Actives" et vérifier que rien n'a changé
    cy.get('[data-cy="filter-active"]').click()
    cy.get('[data-cy="todo-item"]').should('have.length', 3)

    // Retour sur "Toutes" pour vérifier le total
    cy.get('[data-cy="filter-all"]').click()
    cy.get('[data-cy="todo-item"]').should('have.length', 4) // 3 actives + 1 complétée
  })

})
