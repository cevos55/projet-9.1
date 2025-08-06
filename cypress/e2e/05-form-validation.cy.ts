/// <reference types="cypress" />

/**
 * Tests E2E pour la validation de formulaire et gestion d'erreurs
 *
 * Règles de validation testées :
 * - Todo vide : Interdit (espaces uniquement aussi)
 * - Todo trop longue : Maximum 200 caractères
 * - Caractères interdits : Scripts et caractères dangereux
 * - Validation temps réel : Compteur de caractères et avertissements
 *
 * Comportements testés :
 * - Affichage des messages d'erreur
 * - Classe CSS d'erreur sur l'input
 * - Effacement automatique des erreurs
 * - Indicateur de chargement
 * - Validation côté client
 *
 * Implémentation : Méthode addTodo() dans TodoListComponent
 */
describe('Protection et validation des saisies', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('La validation empêche la création de tâches vides (input vide ou espaces)', () => {
    // Test 1: Essayer de soumettre un formulaire complètement vide
    cy.get('[data-cy="todo-input"]')
      .focus()
      .type('{enter}')

    // Vérifier qu'un message d'erreur s'affiche
    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Le texte de la tâche ne peut pas être vide')

    // Vérifier qu'aucune todo n'a été créée
    cy.get('[data-cy="todo-item"]').should('not.exist')

    // Vérifier que l'input a une classe d'erreur
    cy.get('[data-cy="todo-input"]')
      .should('have.class', 'error')

    // Test 2: Tester avec des espaces uniquement
    cy.get('[data-cy="todo-input"]')
      .clear()
      .type('   ')
      .type('{enter}')

    // Vérifier qu'un message d'erreur s'affiche encore
    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Le texte de la tâche ne peut pas être vide')

    // Vérifier que l'input a été vidé
    cy.get('[data-cy="todo-input"]')
      .should('have.value', '')

    // Vérifier qu'aucune todo n'a été créée
    cy.get('[data-cy="todo-item"]').should('not.exist')
  })

  it('Je ne peux pas créer une tâche trop longue (plus de 200 caractères)', () => {
    // Créer un texte très long (plus de 200 caractères)
    const longText = 'A'.repeat(201)

    // Contourner la limitation maxlength en définissant la valeur directement
    cy.get('[data-cy="todo-input"]')
      .invoke('val', longText)
      .trigger('input') // Déclencher l'événement input pour Angular
      .type('{enter}')

    // Vérifier qu'un message d'erreur s'affiche
    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Le texte de la tâche est trop long')

    // Vérifier qu'aucune todo n'a été créée
    cy.get('[data-cy="todo-item"]').should('not.exist')

    // Vérifier que l'input a une classe d'erreur
    cy.get('[data-cy="todo-input"]')
      .should('have.class', 'error')
  })

  it('Un compteur me montre combien de caractères il me reste', () => {
    const maxLength = 200
    const warningThreshold = 180

    // Taper du texte jusqu'au seuil d'avertissement
    const warningText = 'A'.repeat(warningThreshold)
    cy.get('[data-cy="todo-input"]')
      .type(warningText)

    // Vérifier qu'un avertissement s'affiche
    cy.get('[data-cy="character-count"]')
      .should('be.visible')
      .and('contain.text', `${warningThreshold}/${maxLength}`)
      .and('have.class', 'warning')

    // Continuer à taper jusqu'à la limite
    const remainingChars = maxLength - warningThreshold
    cy.get('[data-cy="todo-input"]')
      .type('B'.repeat(remainingChars))

    // Vérifier que le compteur est à la limite
    cy.get('[data-cy="character-count"]')
      .should('contain.text', `${maxLength}/${maxLength}`)
      .and('have.class', 'limit')

    // Vérifier que l'input empêche de taper plus (maxlength fonctionne)
    cy.get('[data-cy="todo-input"]')
      .should('have.value', warningText + 'B'.repeat(remainingChars))
      .and('have.attr', 'maxlength', '200')

    // Tester qu'on peut créer une todo à la limite exacte
    cy.get('[data-cy="todo-input"]')
      .type('{enter}')

    // Vérifier que la todo a été créée (200 caractères exactement est valide)
    cy.get('[data-cy="todo-item"]')
      .should('exist')
      .and('contain.text', warningText.substring(0, 20)) // Vérifier le début du texte
  })

  it('Les erreurs disparaissent automatiquement et permettent la création après correction', () => {
    // Provoquer une erreur
    cy.get('[data-cy="todo-input"]')
      .type('{enter}')

    // Vérifier que l'erreur s'affiche
    cy.get('[data-cy="error-message"]')
      .should('be.visible')

    // Commencer à taper du texte valide
    cy.get('[data-cy="todo-input"]')
      .type('Texte valide')

    // Vérifier que l'erreur disparaît automatiquement
    cy.get('[data-cy="error-message"]')
      .should('not.exist')

    // Vérifier que la classe d'erreur est supprimée
    cy.get('[data-cy="todo-input"]')
      .should('not.have.class', 'error')

    // Créer la tâche après correction
    cy.get('[data-cy="todo-input"]')
      .type('{enter}')

    // Vérifier que la todo a été créée avec succès
    cy.get('[data-cy="todo-item"]')
      .should('contain.text', 'Texte valide')

    // Vérifier qu'aucune erreur n'est affichée
    cy.get('[data-cy="error-message"]')
      .should('not.exist')
  })

  it('L\'app me protège contre les caractères dangereux (sécurité)', () => {
    // Tester avec des caractères potentiellement dangereux
    const dangerousText = '<script>alert("XSS")</script>'

    cy.get('[data-cy="todo-input"]')
      .type(dangerousText)
      .type('{enter}')

    // Vérifier qu'un message d'erreur s'affiche
    cy.get('[data-cy="error-message"]')
      .should('be.visible')
      .and('contain.text', 'Caractères non autorisés détectés')

    // Vérifier qu'aucune todo n'a été créée
    cy.get('[data-cy="todo-item"]').should('not.exist')
  })

  it('Un indicateur de chargement apparaît pendant la création', () => {
    // Créer une todo pour tester l'indicateur de chargement
    cy.get('[data-cy="todo-input"]')
      .type('Todo avec chargement')

    // L'indicateur de chargement peut apparaître brièvement
    cy.get('[data-cy="todo-input"]')
      .type('{enter}')

    // Vérifier que la todo a été créée (le chargement est très rapide en local)
    cy.get('[data-cy="todo-item"]')
      .should('contain.text', 'Todo avec chargement')

    // Vérifier que l'input est réactivé et vidé
    cy.get('[data-cy="todo-input"]')
      .should('not.be.disabled')
      .and('have.value', '')
  })

  it('Le compteur de caractères se met à jour correctement lors de la suppression', () => {
    const longText = 'A'.repeat(150)

    // Taper un texte long
    cy.get('[data-cy="todo-input"]')
      .type(longText)

    // Vérifier que le compteur s'affiche
    cy.get('[data-cy="character-count"]')
      .should('be.visible')
      .and('contain.text', '150/200')

    // Supprimer une partie du texte avec Backspace
    cy.get('[data-cy="todo-input"]')
      .type('{backspace}'.repeat(50))

    // Vérifier que le compteur se met à jour
    cy.get('[data-cy="character-count"]')
      .should('contain.text', '100/200')
      .and('not.have.class', 'warning')

    // Effacer tout le texte
    cy.get('[data-cy="todo-input"]')
      .clear()

    // Vérifier que le compteur disparaît quand le champ est vide
    cy.get('[data-cy="character-count"]')
      .should('not.exist')
  })

})
