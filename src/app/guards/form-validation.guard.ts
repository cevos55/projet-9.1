import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

/**
 * Guard pour valider les paramètres de route et les données de formulaire
 */
export const formValidationGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  try {
    // Vérifier que route et state existent
    if (!route || !state) {
      router.navigate(['/']);
      return false;
    }

    // Vérifier que les paramètres existent
    if (!route.params) {
      router.navigate(['/']);
      return false;
    }

    // Valider l'ID de la todo si présent
    if (route.params['id'] !== undefined) {
      const id = route.params['id'];

      // Vérifier que l'ID n'est pas vide
      if (!id || id.trim() === '') {
        router.navigate(['/']);
        return false;
      }

      // Vérifier la longueur de l'ID (éviter les IDs trop longs)
      if (id.length > 100) {
        router.navigate(['/']);
        return false;
      }

      // Vérifier contre les tentatives d'injection XSS/SQL
      const dangerousPatterns = [
        /<script/i,
        /javascript:/i,
        /on\w+\s*=/i,
        /drop\s+table/i,
        /select\s+\*/i,
        /union\s+select/i
      ];

      if (dangerousPatterns.some(pattern => pattern.test(id))) {
        router.navigate(['/']);
        return false;
      }

      // Valider le format de l'ID (doit être alphanumérique avec tirets et underscores)
      const validIdPattern = /^[a-zA-Z0-9_-]+$/;
      if (!validIdPattern.test(id)) {
        router.navigate(['/']);
        return false;
      }
    }

    // Valider les query parameters si présents
    if (route.queryParams && route.queryParams['filter']) {
      const filter = route.queryParams['filter'];
      const validFilters = ['all', 'active', 'completed'];

      if (!validFilters.includes(filter)) {
        router.navigate(['/']);
        return false;
      }
    }

    // Valider les données de formulaire dans le state si présentes
    if ((state as any).formData) {
      const formData = (state as any).formData;

      // Vérifier que le texte n'est pas vide si présent
      if (formData.text !== undefined) {
        if (typeof formData.text !== 'string' || formData.text.trim() === '') {
          router.navigate(['/']);
          return false;
        }
      }

      // Vérifier que completed est un boolean si présent
      if (formData.completed !== undefined) {
        if (typeof formData.completed !== 'boolean') {
          router.navigate(['/']);
          return false;
        }
      }
    }

    return true;
  } catch (error) {
    // En cas d'erreur, rediriger vers la page d'accueil
    console.error('Erreur dans formValidationGuard:', error);
    router.navigate(['/']);
    return false;
  }
};
