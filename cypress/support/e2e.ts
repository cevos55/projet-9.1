// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Configuration globale pour tous les tests
beforeEach(() => {
  // Intercepter les requêtes API si nécessaire
  // cy.intercept('GET', '/api/**').as('apiCall')
  
  // Visiter la page d'accueil avant chaque test
  cy.visit('/')
})

// Configuration pour ignorer certaines erreurs
Cypress.on('uncaught:exception', (err, runnable) => {
  // Ignorer les erreurs spécifiques qui ne sont pas critiques
  if (err.message.includes('ResizeObserver loop limit exceeded')) {
    return false
  }
  
  // Laisser passer les autres erreurs
  return true
})
