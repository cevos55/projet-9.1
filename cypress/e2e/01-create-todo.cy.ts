/// <reference types="cypress" />


describe('Créer de nouvelles tâches', () => {
  beforeEach(() => {
    // Visiter la page d'accueil avant chaque test
    cy.visit('/')
  })

  it('Je peux taper une tâche et appuyer sur Entrée pour l\'ajouter', () => {
    // Charger les données de test
    cy.fixture('todos').then((data) => {
      const newTodo = data.testData.validTodo

      // Vérifier que le champ d'input est présent
      cy.get('[data-cy="todo-input"]')
        .should('be.visible')
        .and('have.attr', 'placeholder')

      // Ajouter une nouvelle todo
      cy.get('[data-cy="todo-input"]')
        .type(newTodo)
        .should('have.value', newTodo)

      // Appuyer sur Entrée pour ajouter la todo
      cy.get('[data-cy="todo-input"]').type('{enter}')

      // Vérifier que la todo a été ajoutée à la liste
      cy.get('[data-cy="todo-item"]')
        .should('contain.text', newTodo)
        .and('be.visible')

      // Vérifier que l'input a été vidé après l'ajout
      cy.get('[data-cy="todo-input"]').should('have.value', '')

      // Vérifier que la todo n'est pas marquée comme complétée par défaut
      cy.contains('[data-cy="todo-item"]', newTodo)
        .find('[data-cy="todo-checkbox"]')
        .should('not.be.checked')

      // Vérifier le compteur de todos actives
      cy.get('[data-cy="active-count"]')
        .should('contain.text', '1')
    })
  })

  it('Je peux ajouter plusieurs tâches qui s\'affichent dans l\'ordre', () => {
    const todos = ['Première tâche', 'Deuxième tâche', 'Troisième tâche']

    // Ajouter plusieurs todos
    todos.forEach((todo, index) => {
      cy.get('[data-cy="todo-input"]')
        .type(todo)
        .type('{enter}')

      // Vérifier que chaque todo est ajoutée
      cy.get('[data-cy="todo-item"]')
        .should('have.length', index + 1)
    })

    // Vérifier l'ordre des todos
    todos.forEach((todo, index) => {
      cy.get('[data-cy="todo-item"]')
        .eq(index)
        .should('contain.text', todo)
    })

    // Vérifier le compteur total
    cy.get('[data-cy="active-count"]')
      .should('contain.text', todos.length.toString())
  })

  it('Je peux utiliser des emojis et caractères spéciaux dans mes tâches', () => {
    cy.fixture('todos').then((data) => {
      const specialTodo = data.testData.specialCharsTodo
      const unicodeTodo = data.testData.unicodeTodo

      // Tester avec des caractères spéciaux
      cy.get('[data-cy="todo-input"]')
        .type(specialTodo)
        .type('{enter}')

      cy.get('[data-cy="todo-item"]')
        .should('contain.text', specialTodo)

      // Tester avec des emojis
      cy.get('[data-cy="todo-input"]')
        .type(unicodeTodo)
        .type('{enter}')

      cy.get('[data-cy="todo-item"]')
        .should('contain.text', unicodeTodo)

      // Vérifier qu'on a bien 2 todos
      cy.get('[data-cy="todo-item"]').should('have.length', 2)
    })
  })

  it('Les espaces en début et fin de tâche sont automatiquement supprimés', () => {
    const todoWithSpaces = '   Ma tâche avec espaces   '
    const expectedTodo = 'Ma tâche avec espaces'

    // Ajouter une todo avec des espaces
    cy.get('[data-cy="todo-input"]')
      .type(todoWithSpaces)
      .type('{enter}')

    // Vérifier que les espaces ont été supprimés automatiquement
    cy.get('[data-cy="todo-item"]')
      .should('contain.text', expectedTodo)
      .and('not.contain.text', todoWithSpaces)

    // Vérifier que la todo a été créée
    cy.get('[data-cy="todo-item"]').should('have.length', 1)
    cy.get('[data-cy="active-count"]').should('contain.text', '1')
  })

  it('Je peux créer plusieurs tâches rapidement sans problème de performance', () => {
    const rapidTodos = ['Tâche rapide 1', 'Tâche rapide 2', 'Tâche rapide 3', 'Tâche rapide 4']

    // Créer plusieurs todos très rapidement
    rapidTodos.forEach((todo) => {
      cy.get('[data-cy="todo-input"]')
        .type(todo)
        .type('{enter}')
        // Pas d'attente entre les créations pour tester la performance
    })

    // Vérifier que toutes les todos ont été créées correctement
    cy.get('[data-cy="todo-item"]').should('have.length', rapidTodos.length)

    // Vérifier que chaque todo est présente
    rapidTodos.forEach((todo) => {
      cy.get('[data-cy="todo-item"]').should('contain.text', todo)
    })

    // Vérifier le compteur final
    cy.get('[data-cy="active-count"]').should('contain.text', rapidTodos.length.toString())
  })

})
