/// <reference types="cypress" />

describe('Cocher et décocher mes tâches', () => {
  beforeEach(() => {
    cy.visit('/')
    
    // Ajouter quelques todos de test
    cy.get('[data-cy="todo-input"]')
      .type('Tâche à compléter')
      .type('{enter}')
    
    cy.get('[data-cy="todo-input"]')
      .type('Autre tâche')
      .type('{enter}')
  })

  it('Quand je coche une tâche, elle devient barrée et grisée', () => {
    const todoText = 'Tâche à compléter'

    // Vérifier l'état initial (non complétée)
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('not.have.class', 'completed')
      .find('[data-cy="todo-checkbox"]')
      .should('not.be.checked')

    // Marquer la todo comme complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier que la todo est maintenant marquée comme complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('have.class', 'completed')
      .find('[data-cy="todo-checkbox"]')
      .should('be.checked')

    // Vérifier le style visuel (texte barré)
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-text"]')
      .should('have.css', 'text-decoration-line', 'line-through')

    // Vérifier que le compteur de todos actives a diminué
    cy.get('[data-cy="active-count"]')
      .should('contain.text', '1') // Il reste une todo active
  })

  it('Je peux décocher une tâche pour la remettre active', () => {
    const todoText = 'Tâche à compléter'

    // Marquer comme complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier qu'elle est complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('have.class', 'completed')

    // Décocher la todo
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier qu'elle n'est plus complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('not.have.class', 'completed')
      .find('[data-cy="todo-checkbox"]')
      .should('not.be.checked')

    // Vérifier que le style est revenu à la normale
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-text"]')
      .should('not.have.css', 'text-decoration-line', 'line-through')

    // Vérifier que le compteur est revenu à 2
    cy.get('[data-cy="active-count"]')
      .should('contain.text', '2')
  })

  it('Le bouton "Tout cocher" coche toutes mes tâches d\'un coup', () => {
    // Utiliser le bouton "Tout sélectionner" via le label (plus accessible)
    cy.get('label[for="toggle-all"]').click()

    // Vérifier que toutes les todos sont marquées comme complétées
    cy.get('[data-cy="todo-item"]')
      .should('have.length', 2)
      .each(($todo) => {
        cy.wrap($todo)
          .should('have.class', 'completed')
          .find('[data-cy="todo-checkbox"]')
          .should('be.checked')
      })

    // Vérifier que le compteur de todos actives est à 0
    cy.get('[data-cy="active-count"]')
      .should('contain.text', '0')
  })

  it('Je peux cocher une tâche avec mon clavier (Espace)', () => {
    const todoText = 'Tâche à compléter'

    // Naviguer vers la checkbox avec Tab et l'activer avec Espace
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-checkbox"]')
      .focus()
      .type(' ') // Espace pour cocher/décocher

    // Vérifier que la todo est marquée comme complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('have.class', 'completed')
      .find('[data-cy="todo-checkbox"]')
      .should('be.checked')
  })

  it('Mes tâches cochées restent cochées même si je rafraîchis la page', () => {
    const todoText = 'Tâche à compléter'

    // Marquer comme complétée
    cy.contains('[data-cy="todo-item"]', todoText)
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Rafraîchir la page
    cy.reload()

    // Vérifier que l'état est maintenu (si localStorage est utilisé)
    cy.contains('[data-cy="todo-item"]', todoText)
      .should('have.class', 'completed')
      .find('[data-cy="todo-checkbox"]')
      .should('be.checked')
  })

  it('Je peux cocher et décocher rapidement plusieurs tâches sans problème', () => {
    // Cocher rapidement les deux tâches
    cy.contains('[data-cy="todo-item"]', 'Tâche à compléter')
      .find('[data-cy="todo-checkbox"]')
      .click()

    cy.contains('[data-cy="todo-item"]', 'Autre tâche')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier que toutes sont cochées
    cy.get('[data-cy="todo-item"].completed').should('have.length', 2)
    cy.get('[data-cy="active-count"]').should('contain.text', '0')

    // Décocher rapidement
    cy.contains('[data-cy="todo-item"]', 'Tâche à compléter')
      .find('[data-cy="todo-checkbox"]')
      .click()

    cy.contains('[data-cy="todo-item"]', 'Autre tâche')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier que toutes sont décochées
    cy.get('[data-cy="todo-item"].completed').should('have.length', 0)
    cy.get('[data-cy="active-count"]').should('contain.text', '2')
  })

  it('Les compteurs se mettent à jour en temps réel quand je coche des tâches', () => {
    // État initial : 2 tâches actives, 0 complétée
    cy.get('[data-cy="active-count"]').should('contain.text', '2')

    // Cocher la première tâche
    cy.contains('[data-cy="todo-item"]', 'Tâche à compléter')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier mise à jour immédiate : 1 active, 1 complétée
    cy.get('[data-cy="active-count"]').should('contain.text', '1')
    cy.get('[data-cy="completed-count"]').should('contain.text', '1')

    // Cocher la deuxième tâche
    cy.contains('[data-cy="todo-item"]', 'Autre tâche')
      .find('[data-cy="todo-checkbox"]')
      .click()

    // Vérifier mise à jour finale : 0 active, 2 complétées
    cy.get('[data-cy="active-count"]').should('contain.text', '0')
    cy.get('[data-cy="completed-count"]').should('contain.text', '2')
  })

})
