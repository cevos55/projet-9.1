// @ts-nocheck - Ignorer les conflits de types entre Jasmine et Cypress
import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { formValidationGuard } from './form-validation.guard';

describe('FormValidationGuard - Test de validation de formulaire', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
      TestBed.runInInjectionContext(() => formValidationGuard(...guardParameters));

  let router: jasmine.SpyObj<Router>;
  let route: ActivatedRouteSnapshot;
  let state: RouterStateSnapshot;

  beforeEach(() => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // S'assurer que navigate retourne une Promise résolue pour éviter les navigations réelles
    routerSpy.navigate.and.returnValue(Promise.resolve(true));

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    });

    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    route = new ActivatedRouteSnapshot();
    state = { url: '/test', root: route } as RouterStateSnapshot;
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  describe('Validation des paramètres de route', () => {
    it('should allow access when todo ID is valid', () => {
      // Simuler un ID valide dans les paramètres de route
      route.params = { id: 'valid-uuid-123' };

      const result = executeGuard(route, state);

      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should deny access when todo ID is invalid', () => {
      // Simuler un ID invalide (caractères non autorisés)
      route.params = { id: 'invalid-id@#$' };

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should allow access when todo ID is missing', () => {
      // Aucun paramètre ID - devrait être autorisé car optionnel
      route.params = {};

      const result = executeGuard(route, state);

      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should deny access when todo ID is empty string', () => {
      route.params = { id: '' };

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Validation des query parameters', () => {
    it('should allow access with valid filter parameter', () => {
      route.queryParams = { filter: 'active' };
      route.params = { id: 'valid-id' };

      const result = executeGuard(route, state);

      expect(result).toBe(true);
    });

    it('should deny access with invalid filter parameter', () => {
      route.queryParams = { filter: 'invalid-filter' };
      route.params = { id: 'valid-id' };

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should allow access when filter parameter is missing', () => {
      // Filter optionnel, donc devrait être autorisé
      route.queryParams = {};
      route.params = { id: 'valid-id' };

      const result = executeGuard(route, state);

      expect(result).toBe(true);
    });
  });

  describe('Validation des données de formulaire', () => {
    it('should validate form data in route state', () => {
      route.params = { id: 'valid-id' };

      // Simuler des données de formulaire valides
      const validFormData = {
        text: 'Tâche valide',
        completed: false
      };

      // Ajouter les données au state
      (state as any).formData = validFormData;

      const result = executeGuard(route, state);

      expect(result).toBe(true);
    });

    it('should reject invalid form data', () => {
      route.params = { id: 'valid-id' };

      // Simuler des données de formulaire invalides
      const invalidFormData = {
        text: '', // Texte vide
        completed: 'invalid' // Type incorrect
      };

      (state as any).formData = invalidFormData;

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Gestion des erreurs', () => {
    it('should handle malformed route parameters gracefully', () => {
      // Simuler des paramètres malformés
      route.params = null as any;

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should handle undefined route gracefully', () => {
      const result = executeGuard(null as any, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should handle undefined state gracefully', () => {
      route.params = { id: 'valid-id' };

      const result = executeGuard(route, null as any);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Validation de sécurité', () => {
    it('should prevent XSS in route parameters', () => {
      // Simuler une tentative d'injection XSS
      route.params = { id: '<script>alert("xss")</script>' };

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should validate against SQL injection patterns', () => {
      // Simuler une tentative d'injection SQL
      route.params = { id: "'; DROP TABLE todos; --" };

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should limit parameter length', () => {
      // Simuler un paramètre trop long
      const longId = 'a'.repeat(1000);
      route.params = { id: longId };

      const result = executeGuard(route, state);

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/']);
    });
  });

  describe('Performance', () => {
    it('should execute validation quickly', () => {
      route.params = { id: 'valid-id' };

      const startTime = performance.now();
      const result = executeGuard(route, state);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(5); // Moins de 5ms
      expect(result).toBe(true);
    });

    it('should handle multiple validations efficiently', () => {
      const validations = Array.from({ length: 100 }, () => {
        route.params = { id: 'valid-id-' + Math.random() };
        return () => executeGuard(route, state);
      });

      const startTime = performance.now();
      validations.forEach(validation => validation());
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(50); // Moins de 50ms pour 100 validations
    });
  });
});
