/// <reference types="cypress" />

describe('Supprimer mes tâches', () => {
  beforeEach(() => {
    cy.visit('/')
    
    // Ajouter quelques todos de test
    const testTodos = [
      'Todo à supprimer',
      'Todo à conserver',
      'Autre todo à supprimer'
    ]

    testTodos.forEach(todo => {
      cy.get('[data-cy="todo-input"]')
        .type(todo)
        .type('{enter}')
    })
  })

  it('Suppression de tâche individuelle (bouton caché, suppression immédiate)', () => {
    const todoToDelete = 'Todo à supprimer'

    // Vérifier que la todo existe initialement
    cy.contains('[data-cy="todo-item"]', todoToDelete)
      .should('be.visible')

    // Vérifier le nombre initial de todos
    cy.get('[data-cy="todo-item"]').should('have.length', 3)

    // Vérifier que le bouton de suppression existe mais est caché par défaut (UX)
    cy.contains('[data-cy="todo-item"]', todoToDelete)
      .find('[data-cy="delete-button"]')
      .should('exist')
      .and('not.be.visible')

    // Supprimer la todo en cliquant sur le bouton (force car caché par défaut)
    cy.contains('[data-cy="todo-item"]', todoToDelete)
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    // Vérifier que la suppression est immédiate (pas de popup de confirmation)
    cy.contains('[data-cy="todo-item"]', todoToDelete)
      .should('not.exist')

    // Vérifier que le nombre de todos a diminué
    cy.get('[data-cy="todo-item"]').should('have.length', 2)

    // Vérifier que les autres todos sont toujours présentes
    cy.get('[data-cy="todo-item"]')
      .should('contain.text', 'Todo à conserver')
      .and('contain.text', 'Autre todo à supprimer')

    // Vérifier que le compteur a été mis à jour
    cy.get('[data-cy="active-count"]')
      .should('contain.text', '2')
  })

  it('Je peux supprimer plusieurs tâches une par une', () => {
    // Supprimer la première todo
    cy.contains('[data-cy="todo-item"]', 'Todo à supprimer')
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    // Vérifier qu'il reste 2 todos
    cy.get('[data-cy="todo-item"]').should('have.length', 2)

    // Supprimer la troisième todo (maintenant deuxième dans la liste)
    cy.contains('[data-cy="todo-item"]', 'Autre todo à supprimer')
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    // Vérifier qu'il reste 1 todo
    cy.get('[data-cy="todo-item"]').should('have.length', 1)

    // Vérifier que seule la todo conservée reste
    cy.get('[data-cy="todo-item"]')
      .should('contain.text', 'Todo à conserver')
  })

  it('Je peux supprimer une tâche même si elle est cochée', () => {
    const todoText = 'Todo à supprimer'

    // Marquer la todo comme complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier qu'elle est complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('have.class', 'completed')

    // Supprimer la todo complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    // Vérifier que la todo a été supprimée
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('not.exist')

    // Vérifier le nombre de todos restantes
    cy.get('[data-cy="todo-item"]').should('have.length', 2)
  })

  it('Le bouton "Supprimer terminées" efface toutes les tâches cochées', () => {
    // Marquer quelques todos comme complétées
    cy.contains('[data-cy="todo-item"]', 'Todo à supprimer')
      .find('[data-cy="todo-checkbox"]')
      .click()

    cy.contains('[data-cy="todo-item"]', 'Autre todo à supprimer')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier qu'on a 2 todos complétées
    cy.get('[data-cy="todo-item"].completed')
      .should('have.length', 2)

    // Cliquer sur le bouton "Supprimer les complétées"
    cy.get('[data-cy="clear-completed"]').click()

    // Vérifier que seules les todos complétées ont été supprimées
    cy.get('[data-cy="todo-item"]')
      .should('have.length', 1)
      .and('contain.text', 'Todo à conserver')

    // Vérifier qu'aucune todo complétée ne reste
    cy.get('[data-cy="todo-item"].completed')
      .should('not.exist')
  })

  it('Supprimer toutes les tâches affiche le message de liste vide', () => {
    // Supprimer toutes les todos une par une
    cy.contains('[data-cy="todo-item"]', 'Todo à supprimer')
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    cy.contains('[data-cy="todo-item"]', 'Todo à conserver')
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    cy.contains('[data-cy="todo-item"]', 'Autre todo à supprimer')
      .find('[data-cy="delete-button"]')
      .click({ force: true })

    // Vérifier que toutes les todos ont été supprimées
    cy.get('[data-cy="todo-item"]').should('not.exist')

    // Vérifier que le message de liste vide s'affiche
    cy.get('[data-cy="empty-message"]').should('be.visible')

    // Vérifier que les compteurs ne s'affichent plus
    cy.get('[data-cy="active-count"]').should('not.exist')
    cy.get('[data-cy="total-count"]').should('not.exist')
  })

  it('Le bouton "Supprimer terminées" n\'apparaît que s\'il y a des tâches terminées', () => {
    // Au début, aucune tâche n'est terminée
    cy.get('[data-cy="clear-completed"]').should('not.exist')

    // Marquer une tâche comme terminée
    cy.contains('[data-cy="todo-item"]', 'Todo à supprimer')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Le bouton "Supprimer terminées" doit maintenant apparaître
    cy.get('[data-cy="clear-completed"]').should('be.visible')

    // Utiliser le bouton pour supprimer les terminées
    cy.get('[data-cy="clear-completed"]').click()

    // Le bouton doit disparaître car il n'y a plus de tâches terminées
    cy.get('[data-cy="clear-completed"]').should('not.exist')

    // Vérifier qu'il reste bien des tâches actives
    cy.get('[data-cy="todo-item"]').should('have.length', 2)
  })

})
