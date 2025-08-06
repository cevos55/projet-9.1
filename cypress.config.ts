import { defineConfig } from 'cypress'

export default defineConfig({
  // Configuration globale pour Cypress
  e2e: {
    // URL de base de l'application Angular en développement
    baseUrl: 'http://localhost:4200',
    
    // Dossier contenant les tests E2E
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    
    // Dossier pour les fixtures (données de test)
    fixturesFolder: 'cypress/fixtures',
    
    // Dossier pour les captures d'écran
    screenshotsFolder: 'cypress/screenshots',
    
    // Dossier pour les vidéos
    videosFolder: 'cypress/videos',
    
    // Dossier pour les commandes personnalisées
    supportFile: 'cypress/support/e2e.ts',
    
    // Configuration du viewport par défaut
    viewportWidth: 1280,
    viewportHeight: 720,
    
    // Timeout par défaut pour les commandes
    defaultCommandTimeout: 10000,
    
    // Timeout pour les requêtes
    requestTimeout: 10000,
    
    // Timeout pour le chargement des pages
    pageLoadTimeout: 30000,
    
    // Configuration pour les tests
    setupNodeEvents(on, config) {
      // Ici vous pouvez ajouter des plugins ou des tâches personnalisées
      
      // Plugin pour les tâches personnalisées
      on('task', {
        // Exemple de tâche personnalisée pour logger
        log(message) {
          console.log(message)
          return null
        },
        
        // Tâche pour nettoyer les données de test
        clearDatabase() {
          // Logique pour nettoyer la base de données si nécessaire
          return null
        }
      })
      
      // Configuration pour les captures d'écran en cas d'échec
      on('after:screenshot', (details) => {
        console.log('Screenshot taken:', details.path)
      })
      
      return config
    },
    
    // Configuration pour l'enregistrement vidéo
    video: true,
    videoCompression: 32,
    
    // Configuration pour les captures d'écran
    screenshotOnRunFailure: true,
    
    // Retry configuration
    retries: {
      runMode: 2,    // Nombre de tentatives en mode run
      openMode: 0    // Nombre de tentatives en mode open
    },
    
    // Variables d'environnement pour les tests
    env: {
      // URL de l'API si vous en avez une
      apiUrl: 'http://localhost:3000/api',
      
      // Autres variables d'environnement
      testUser: 'test@example.com',
      testPassword: 'password123'
    }
  },
  
  // Configuration pour les tests de composants (si nécessaire)
  component: {
    devServer: {
      framework: 'angular',
      bundler: 'webpack',
    },
    specPattern: '**/*.cy.ts'
  }
})
