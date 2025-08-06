# 🎯 Guide des Sélecteurs Cypress

## 📋 Sélecteurs data-cy Utilisés

### **Formulaire de Saisie**
| Sélecteur | Élément | Description |
|-----------|---------|-------------|
| `[data-cy="todo-input"]` | Input text | Champ de saisie des nouvelles todos |
| `[data-cy="loading-spinner"]` | Div | Indicateur de chargement |
| `[data-cy="character-count"]` | Div | Compteur de caractères (180+/200) |
| `[data-cy="error-message"]` | Div | Message d'erreur de validation |

### **Liste des Todos**
| Sélecteur | Élément | Description |
|-----------|---------|-------------|
| `[data-cy="todo-item"]` | Li | Élément de todo individuel |
| `[data-cy="todo-checkbox"]` | Input checkbox | Case à cocher pour compléter |
| `[data-cy="todo-text"]` | Label | Texte de la todo |
| `[data-cy="delete-button"]` | Button | Bouton de suppression (caché par défaut) |
| `[data-cy="toggle-all"]` | Input checkbox | Bouton tout sélectionner/désélectionner |

### **Filtres et Navigation**
| Sélecteur | Élément | Description |
|-----------|---------|-------------|
| `[data-cy="filter-all"]` | Link | Filtre "Toutes" |
| `[data-cy="filter-active"]` | Link | Filtre "Actives" |
| `[data-cy="filter-completed"]` | Link | Filtre "Terminées" |

### **Statistiques et Actions**
| Sélecteur | Élément | Description |
|-----------|---------|-------------|
| `[data-cy="active-count"]` | Span | Compteur de todos actives |
| `[data-cy="total-count"]` | Span | Compteur total de todos |
| `[data-cy="completed-count"]` | Span | Compteur de todos complétées |
| `[data-cy="clear-completed"]` | Button | Bouton supprimer les complétées |
| `[data-cy="empty-message"]` | Div | Message pour liste vide |

## 🎨 Classes CSS Importantes

### **États des Todos**
- `.completed` : Todo marquée comme terminée
- `.error` : Input en état d'erreur
- `.active` : Filtre actuellement sélectionné

### **Styles Visuels**
- `.warning` : Compteur de caractères en avertissement (180+)
- `.limit` : Compteur de caractères à la limite (200)
- `.destroy` : Bouton de suppression (caché par défaut)

## 🔧 Bonnes Pratiques

### **Utilisation des Sélecteurs**
```typescript
// ✅ Bon : Utiliser data-cy
cy.get('[data-cy="todo-input"]')

// ❌ Éviter : Sélecteurs CSS fragiles
cy.get('.new-todo')
cy.get('input[type="text"]')
```

### **Combinaisons Courantes**
```typescript
// Trouver une todo spécifique
cy.contains('[data-cy="todo-item"]', 'Mon texte')

// Vérifier l'état d'une todo
cy.contains('[data-cy="todo-item"]', 'Mon texte')
  .should('have.class', 'completed')

// Interagir avec les éléments d'une todo
cy.contains('[data-cy="todo-item"]', 'Mon texte')
  .find('[data-cy="todo-checkbox"]')
  .click()
```

## 📝 Notes d'Implémentation

- **Bouton de suppression** : Utilise `{force: true}` car caché par défaut
- **Validation** : Messages d'erreur s'effacent automatiquement après 5s
- **Filtrage** : Utilise le pipe `FilterTodosPipe` côté Angular
- **Persistance** : Données stockées dans `TodoService` (localStorage)
