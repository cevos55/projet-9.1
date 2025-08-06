// @ts-nocheck - Ignorer les conflits de types entre Jasmine et Cypress
import { IdGenerator } from './id-generator';

describe('IdGenerator - Test de génération d\'ID unique', () => {
  describe('generateUniqueId', () => {
    it('should generate unique string IDs', () => {
      const id1 = IdGenerator.generateUniqueId();
      const id2 = IdGenerator.generateUniqueId();

      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
      expect(id1).not.toEqual(id2);
      expect(id1).toMatch(/^todo_\d+_[a-z0-9]+$/);
    });

    it('should generate IDs with consistent format', () => {
      const id = IdGenerator.generateUniqueId();

      // Vérifier le format: todo_timestamp_randomString (8 ou 9 caractères)
      expect(id).toMatch(/^todo_\d{13}_[a-z0-9]{8,9}$/);

      // Vérifier que le timestamp est récent (dans les 1000ms)
      const parts = id.split('_');
      const timestamp = parseInt(parts[1]);
      const now = Date.now();
      expect(Math.abs(now - timestamp)).toBeLessThan(1000);
    });

    it('should generate multiple unique IDs rapidly', () => {
      const ids = new Set<string>();
      const numberOfIds = 1000;

      const startTime = performance.now();

      for (let i = 0; i < numberOfIds; i++) {
        const id = IdGenerator.generateUniqueId();
        ids.add(id);
      }

      const endTime = performance.now();

      // Vérifier l'unicité
      expect(ids.size).toBe(numberOfIds);

      // Vérifier la performance (moins de 100ms pour 1000 IDs)
      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should handle concurrent generation', async () => {
      const promises = Array.from({ length: 100 }, () =>
        Promise.resolve(IdGenerator.generateUniqueId())
      );

      const ids = await Promise.all(promises);
      const uniqueIds = new Set(ids);

      expect(uniqueIds.size).toBe(100);
    });

    it('should generate IDs safe for HTML and URLs', () => {
      const id = IdGenerator.generateUniqueId();

      // Vérifier qu'il n'y a pas de caractères dangereux
      expect(id).not.toContain('<');
      expect(id).not.toContain('>');
      expect(id).not.toContain('"');
      expect(id).not.toContain("'");
      expect(id).not.toContain('&');
      expect(id).not.toContain(' ');

      // Vérifier que c'est sûr pour les URLs
      expect(encodeURIComponent(id)).toBe(id);
    });
  });

  describe('generateSequentialId', () => {
    it('should return 1 for empty array', () => {
      const result = IdGenerator.generateSequentialId([]);
      expect(result).toBe(1);
    });

    it('should return next sequential number', () => {
      const existingIds = [1, 2, 5, 3];
      const result = IdGenerator.generateSequentialId(existingIds);
      expect(result).toBe(6);
    });

    it('should handle single element array', () => {
      const result = IdGenerator.generateSequentialId([10]);
      expect(result).toBe(11);
    });

    it('should handle negative numbers', () => {
      const existingIds = [-5, -2, 0, 3];
      const result = IdGenerator.generateSequentialId(existingIds);
      expect(result).toBe(4);
    });

    it('should handle duplicate numbers', () => {
      const existingIds = [1, 2, 2, 3, 3, 3];
      const result = IdGenerator.generateSequentialId(existingIds);
      expect(result).toBe(4);
    });

    it('should handle large arrays efficiently', () => {
      const largeArray = Array.from({ length: 10000 }, (_, i) => i);

      const startTime = performance.now();
      const result = IdGenerator.generateSequentialId(largeArray);
      const endTime = performance.now();

      expect(result).toBe(10000);
      expect(endTime - startTime).toBeLessThan(10); // Moins de 10ms
    });

    it('should handle unsorted arrays', () => {
      const unsortedIds = [10, 1, 5, 3, 8, 2];
      const result = IdGenerator.generateSequentialId(unsortedIds);
      expect(result).toBe(11);
    });

    it('should handle floating point numbers by flooring them', () => {
      const floatIds = [1.5, 2.9, 3.1];
      const result = IdGenerator.generateSequentialId(floatIds);
      expect(result).toBe(4); // Math.max(1, 2, 3) + 1
    });
  });

  describe('Validation et utilitaires', () => {
    it('should validate generated unique IDs', () => {
      const id = IdGenerator.generateUniqueId();

      // Test de validation basique
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(10);
      expect(id.startsWith('todo_')).toBe(true);
    });

    it('should generate IDs that work as object keys', () => {
      const obj: { [key: string]: any } = {};

      for (let i = 0; i < 100; i++) {
        const id = IdGenerator.generateUniqueId();
        obj[id] = i;
      }

      expect(Object.keys(obj).length).toBe(100);
    });

    it('should generate IDs that work as Map keys', () => {
      const map = new Map<string, number>();

      for (let i = 0; i < 100; i++) {
        const id = IdGenerator.generateUniqueId();
        map.set(id, i);
      }

      expect(map.size).toBe(100);
    });
  });

  describe('Edge cases et robustesse', () => {
    it('should handle system clock changes gracefully', () => {
      // Simuler un changement d'horloge en générant des IDs rapidement
      const ids = [];

      for (let i = 0; i < 10; i++) {
        ids.push(IdGenerator.generateUniqueId());
      }

      // Tous devraient être uniques même avec des timestamps potentiellement identiques
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(10);
    });

    it('should handle memory pressure', () => {
      // Test de stress pour vérifier la gestion mémoire
      const ids: string[] = [];

      expect(() => {
        for (let i = 0; i < 50000; i++) {
          ids.push(IdGenerator.generateUniqueId());
        }
      }).not.toThrow();

      // Vérifier l'unicité même sous pression
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(50000);
    });

    it('should handle invalid input for sequential ID generation', () => {
      expect(() => IdGenerator.generateSequentialId(null as any)).not.toThrow();
      expect(() => IdGenerator.generateSequentialId(undefined as any)).not.toThrow();

      // Devrait retourner 1 pour les entrées invalides
      expect(IdGenerator.generateSequentialId(null as any)).toBe(1);
      expect(IdGenerator.generateSequentialId(undefined as any)).toBe(1);
    });
  });
});