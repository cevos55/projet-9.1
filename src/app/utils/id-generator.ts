/**
 * Utilitaire pour générer des IDs uniques pour les todos
 */
export class IdGenerator {
  /**
   * Génère un ID unique basé sur timestamp et random
   */
  static generateUniqueId(): string {
    return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Génère un ID numérique séquentiel
   */
  static generateSequentialId(existingIds: number[]): number {
    if (!existingIds || existingIds.length === 0) return 1;
    const maxId = Math.max(...existingIds.map(id => Math.floor(id)));
    return maxId + 1;
  }

  /**
   * Valide si une chaîne est un ID valide généré par cette classe
   */
  static isValidId(id: string): boolean {
    if (!id || typeof id !== 'string') {
      return false;
    }

    // Vérifier le format todo_timestamp_randomString
    const todoIdRegex = /^todo_\d{13}_[a-z0-9]{8,9}$/;
    return todoIdRegex.test(id);
  }

  /**
   * Génère un ID court pour les cas où la longueur est importante
   */
  static generateShortId(): string {
    return Math.random().toString(36).substring(2, 12);
  }

  /**
   * Génère un ID numérique unique
   */
  static generateNumericId(): string {
    return Date.now().toString() + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  }
}