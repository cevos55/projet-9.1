/**
 * Interface définissant la structure d'une todo
 */
export interface Todo {
  /** Identifiant unique de la todo */
  id: string;
  
  /** Texte de la todo */
  text: string;
  
  /** Statut de completion de la todo */
  completed: boolean;
  
  /** Date de création de la todo */
  createdAt: Date;
}

/**
 * Type pour les filtres de todos
 */
export type TodoFilter = 'all' | 'active' | 'completed';

/**
 * Interface pour les mises à jour partielles de todo
 */
export interface TodoUpdate {
  text?: string;
  completed?: boolean;
}

/**
 * Interface pour les statistiques des todos
 */
export interface TodoStats {
  total: number;
  active: number;
  completed: number;
}
