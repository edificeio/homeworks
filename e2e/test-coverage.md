# Test Coverage — homeworks

**Date** : 2026-03-13
**Sources analysées** : legacy/docs/WORKFLOWS.md, cible/docs/, cible/frontend/src/

## Mapping des workflows

| WF    | Nom du workflow                           | Source WORKFLOWS.md            |
| ----- | ----------------------------------------- | ------------------------------ |
| WF-01 | Création d'un cahier                      | Workflow: Création d'un cahier |
| WF-02 | Consultation — Vue par semaine            | Workflow: Consultation d'un cahier |
| WF-03 | Ajouter une activité                      | Sous-workflow: Ajouter une activité |
| WF-04 | Modifier une activité                     | Sous-workflow: Modifier une activité |
| WF-05 | Supprimer une activité                    | Sous-workflow: Supprimer une activité |
| WF-06 | Créer une activité récurrente             | Sous-workflow: Créer une activité récurrente |
| WF-07 | Modifier une occurrence de récurrence     | Sous-workflow: Modifier une occurrence |
| WF-08 | Supprimer une récurrence                  | Sous-workflow: Supprimer une récurrence |
| WF-09 | Modifier le pattern de récurrence         | Sous-workflow: Modifier le pattern |
| WF-10 | Marquer comme faite (Étudiant)            | Workflow: Marquer une activité comme faite |
| WF-11 | Partager un cahier                        | Workflow: Partager un cahier |
| WF-12 | Supprimer un cahier                       | Workflow: Supprimer un cahier |
| WF-13 | Filtrer et trier (Explorer)               | Workflow: Filtrer et trier |
| WF-14 | Redirections legacy                       | Workflow: Redirections de rétrocompatibilité |

## Couverture par domaine

### Library — Explorer (`@edifice.io/react`)

> Route `/` — Explorer provient de `@edifice.io/react` : smoke test uniquement.

| #   | WF                         | Scénario                          | Route API couverte  | Fichier spec          |
| --- | -------------------------- | --------------------------------- | ------------------- | --------------------- |
| 1   | WF-01, WF-11, WF-12, WF-13 | Route accessible, Explorer monté | GET /homeworks/list | library/smoke.spec.ts |

### Notebook — Vue semaine

| #   | WF    | Scénario                                       | Route API couverte     | Fichier spec               |
| --- | ----- | ---------------------------------------------- | ---------------------- | -------------------------- |
| 2   | WF-02 | Affiche la vue semaine ou l'état vide           | GET /homeworks/get/:id | notebook/week-view.spec.ts |
| 3   | WF-02 | Affiche le label "Semaine du X au Y"            | —                      | notebook/week-view.spec.ts |
| 4   | WF-02 | Affiche les 6 onglets jours dans le sidebar     | —                      | notebook/week-view.spec.ts |
| 5   | WF-02 | Affiche les metadata du cahier                  | —                      | notebook/week-view.spec.ts |
| 6   | WF-02 | Navigue à la semaine précédente                 | —                      | notebook/week-view.spec.ts |
| 7   | WF-02 | Navigue à la semaine suivante                   | —                      | notebook/week-view.spec.ts |
| 8   | WF-02 | Clic onglet jour ouvre la vue jour              | —                      | notebook/week-view.spec.ts |
| 9   | WF-02 | Clic SEMAINE revient à la vue semaine           | —                      | notebook/week-view.spec.ts |
| 10  | WF-02 | Bouton retour revient à la vue semaine          | —                      | notebook/week-view.spec.ts |

### Notebook — Vue jour

| #   | WF    | Scénario                                       | Route API couverte         | Fichier spec              |
| --- | ----- | ---------------------------------------------- | -------------------------- | ------------------------- |
| 11  | WF-02 | Affiche les entrées du jour ou l'état vide      | GET /homeworks/get/:id     | notebook/day-view.spec.ts |
| 12  | WF-02 | Bouton retour revient à la vue semaine          | —                          | notebook/day-view.spec.ts |
| 13  | WF-04 | Clic sur une entrée passe en mode édition       | —                          | notebook/day-view.spec.ts |
| 14  | WF-04 | Sauvegarde une entrée modifiée                  | PUT /homeworks/:id/entry   | notebook/day-view.spec.ts |
| 15  | WF-04 | Annule l'édition d'une entrée                   | —                          | notebook/day-view.spec.ts |
| 16  | WF-03 | Bouton ajouter visible pour un éditeur          | —                          | notebook/day-view.spec.ts |
| 17  | WF-05 | Supprime une entrée avec confirmation           | PUT /homeworks/:id/entry/delete | notebook/day-view.spec.ts |

### Notebook — Récurrence

| #   | WF    | Scénario                                                | Route API couverte                          | Fichier spec                |
| --- | ----- | ------------------------------------------------------- | ------------------------------------------- | --------------------------- |
| 18  | WF-06 | Bouton récurrence ↻ visible sur entrée récurrente       | —                                           | notebook/recurrence.spec.ts |
| 19  | WF-09 | Ouvre la modale de récurrence (fréquence, jours, date)  | —                                           | notebook/recurrence.spec.ts |
| 20  | WF-09 | Modale contient fréquence, jours et date de fin         | —                                           | notebook/recurrence.spec.ts |
| 21  | WF-09 | Validation : save désactivé si date de fin vide         | —                                           | notebook/recurrence.spec.ts |
| 22  | WF-08 | Suppression entrée récurrente → modale de portée        | PUT /homeworks/:id/entries/recurrence/delete | notebook/recurrence.spec.ts |
| 23  | WF-07 | Modale de portée contient one/future/all                | —                                           | notebook/recurrence.spec.ts |

### Redirections — URLs legacy

| #   | WF    | Scénario                                       | Route API couverte | Fichier spec                     |
| --- | ----- | ---------------------------------------------- | ------------------ | -------------------------------- |
| 24  | WF-14 | #/view-homeworks/:id → /id/:id                 | —                  | redirections/legacy-urls.spec.ts |
| 25  | WF-14 | #/edit-homeworks/:id → /id/:id                 | —                  | redirections/legacy-urls.spec.ts |
| 26  | WF-14 | #/create-homeworks → /                         | —                  | redirections/legacy-urls.spec.ts |

### Notebook — Statut élève

> Requiert le profil Élève (`auth-user-frontend` → paolo.braija). Tests skippés en profil enseignant.

| #   | WF    | Scénario                                       | Route API couverte               | Fichier spec                   |
| --- | ----- | ---------------------------------------------- | -------------------------------- | ------------------------------ |
| 27  | WF-10 | Checkbox "À faire" / "Fait" visible            | GET /homeworks/:id/entry/status  | notebook/entry-status.spec.ts  |
| 28  | WF-10 | L'élève peut cocher/décocher une entrée        | PUT /homeworks/:id/entry/status  | notebook/entry-status.spec.ts  |
| 29  | WF-10 | L'élève ne voit pas les boutons d'édition      | —                                | notebook/entry-status.spec.ts  |

## Récapitulatif

|                                | Nombre |
| ------------------------------ | ------ |
| Workflows dans WORKFLOWS.md   | 14     |
| Workflows couverts             | 14     |
| Workflows non migrés           | 0      |
| Workflows délégués (Explorer)  | 4      |
| Scénarios totaux               | 29     |
| Specs générées                 | 6      |

## Workflows délégués à Explorer (@edifice.io/react)

Ces workflows sont implémentés par le composant partagé Explorer. Couverts par le smoke test (#1).

| WF    | Nom du workflow            | Composant                    |
| ----- | -------------------------- | ---------------------------- |
| WF-01 | Création d'un cahier       | Explorer create action       |
| WF-11 | Partager un cahier         | Explorer share action        |
| WF-12 | Supprimer un cahier        | Explorer trash/delete action |
| WF-13 | Filtrer et trier           | Explorer filters/orders      |

## Routes API non couvertes

- `PUT /homeworks/:id/share/resource` — Géré par Explorer (@edifice.io/react)
- `PUT /userbook/preference/homeworks` — Préférences UI, non testable en isolation
