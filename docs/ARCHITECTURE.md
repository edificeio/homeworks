# Architecture Frontend

## Stack technique

| Technologie               | Version | Role                                          |
| ------------------------- | ------- | --------------------------------------------- |
| React                     | 18.3.1  | UI framework                                  |
| React Router              | 6.x     | Routage SPA                                   |
| @tanstack/react-query     | 5.x     | Gestion des queries (fetch, cache, mutations) |
| Zustand                   | 4.x     | State management global/complexe              |
| i18next                   | 23.x    | Internationalisation                          |
| Vite                      | 5.x     | Build tool & dev server                       |
| TypeScript                | 5.x     | Typage statique                               |
| Vitest                    | latest  | Tests unitaires et d'integration              |
| @testing-library/react    | latest  | Utilitaires de test React                     |
| MSW (Mock Service Worker) | latest  | Mock des appels HTTP en test                  |

## Librairie de composants

Les composants de base proviennent de **@edifice.io/react** ([edifice-frontend-framework](https://github.com/edificeio/edifice-frontend-framework)), dont le [Storybook](https://edificeio.github.io/edifice-frontend-framework/?path=/docs/introduction-welcome--docs&globals=theme:neo) documente l'ensemble des composants disponibles.

Cette librairie fournit :

- **Composants** : `packages/react/src/react/components` et `packages/react/src/react/modules`
- **Hooks** : `packages/react/src/hooks`
- **Providers** : `packages/react/src/react/providers`
- **Types** : `packages/react/src/react/types`
- **Utils** : `packages/react/src/react/utils`

Tout composant / hook / provider / type / utilitaire **n'existant pas** dans cette librairie est a creer dans l'application.

## Structure du dossier `src/`

```
src/
├── assets/          Images, icones et assets globaux de l'application
├── components/      Composants React specifiques a l'application
├── config/          Constantes de l'application (constants.ts)
├── features/        Composants complexes composant les pages
├── hooks/           Hooks React specifiques a l'application
├── mocks/           Mocks MSW pour les tests Vitest
├── models/          Types et interfaces TypeScript
├── providers/       Providers React specifiques (QueryClient, etc.)
├── routes/          Un dossier par route React (lazy-loaded)
├── services/
│   ├── api/         Services d'appels API (encapsulent le client REST)
│   └── queries/     Hooks @tanstack/react-query (useQuery, useMutation)
├── store/           Stores Zustand globaux
└── i18n.ts          Configuration i18next
```

### Regles par dossier

#### `components/`

Composants reutilisables specifiques a l'application. Chaque composant est accompagne de son fichier de test `[nom].test.tsx` qui couvre les fonctionnalites principales.

#### `features/`

Modules fonctionnels complexes qui composent les pages. **Chaque feature est autonome** : elle ignore les autres features, il n'y a pas de state partage entre elles. La communication se fait via les stores Zustand ou les queries React-Query.

#### `config/`

Contient les constantes de l'application dans un fichier `constants.ts` : tailles de page, cles de stockage, listes de valeurs, etc.

#### `services/api/`

Fonctions factory encapsulant les appels HTTP via le client REST genere (`@edifice.io/<app>-client-rest`). Chaque service regroupe les appels d'un meme domaine metier.

#### `services/queries/`

Surcouche @tanstack/react-query au-dessus des services API. Expose des hooks `useQuery` et `useMutation` avec la gestion du cache, du stale time et de l'invalidation.

#### `store/`

Stores Zustand pour les etats globaux ou complexes (modales, selections, filtres). Utilise un pattern `createSelectors` pour un acces granulaire : `useMyStore.use.myField()`.

#### `routes/`

Chaque route est dans son propre dossier avec lazy-loading (`React.lazy`). Les routes principales incluent un error boundary et une gestion 404.

#### `mocks/`

Configuration MSW pour intercepter les appels HTTP en test. Contient :

- `setup.ts` : demarrage/arret du serveur MSW
- `handlers.ts` : handlers de mock par endpoint
- Un composant wrapper `mockedProvider.tsx` pour les tests (QueryClientProvider + EdificeClientProvider + MemoryRouter)

## Configuration React-Query

Le `QueryClient` est configure dans `src/providers/index.tsx` :

- **Retry** : desactive (`retry: false`)
- **Refetch on window focus** : desactive
- **Stale time** : 2 minutes
- **Gestion d'erreur** : redirection vers `/auth/login` si session expiree (`NOT_LOGGED_IN`)
- **DevTools** : actives en developpement

## Configuration i18n

- Backend HTTP : charge depuis `/i18n` et `/<app>/i18n`
- Namespaces : `"common"`, `"<app>"`
- Langue de fallback : `fr`
- Interpolation : `[[` et `]]` (convention Edifice)

## Configuration Vite

- **Base URL** : `/<app>` en production, vide en dev
- **Proxy** : redirige les appels API vers le backend local (port 8090)
- **Port dev** : 4200
- **Port preview** : 4300
- **Path alias** : `~/*` pointe vers `src/*`

## Tests

Chaque composant ou feature est accompagne d'un fichier de test `[nom].test.tsx`.

- **Runner** : Vitest avec environnement jsdom
- **Utilitaires** : @testing-library/react pour le rendu et les assertions DOM
- **Mocks HTTP** : MSW pour intercepter les appels reseau
- **Coverage** : provider v8, rapport dans `./coverage/`
- **Objectif** : couvrir les fonctionnalites principales et les cas critiques (pas de 100% obligatoire)

## JSDoc

Toute fonction, hook, composant ou type exporte doit etre documente avec JSDoc. La documentation doit etre concise et utile :

- **Composants** : decrire le role du composant et ses props principales
- **Hooks** : decrire ce que le hook retourne et dans quel contexte l'utiliser
- **Fonctions utilitaires** : decrire les parametres, le retour et un exemple si le comportement n'est pas evident
- **Types/Interfaces** : decrire le role du type et ses champs non triviaux
- **Services/Queries** : decrire l'endpoint appele et le format de la reponse

```typescript
/**
 * Affiche une carte de cahier de textes avec son titre et sa vignette.
 * @param props.homework - Les donnees du cahier de textes a afficher
 * @param props.onClick - Callback appele au clic sur la carte
 */
export const HomeworkCard = ({ homework, onClick }: HomeworkCardProps) => {
```

Ne pas documenter ce qui est evident (getters triviaux, re-exports). Privilegier `@param`, `@returns`, `@example` et `@throws` quand pertinent.

## Data Test ID

Pour faciliter l'ecriture de tests automatises (Web et Mobile), les elements interactifs du DOM doivent porter un attribut `data-testid`.

### Format

```
<module>-<mot-cle>-<contexte>
```

- Separateur : `-`
- **Prefixe** : le nom du module (ex: `homeworks`)
- **Mot-cle** : type d'element (`button`, `input`, `label`, etc.)
- **Contexte** : action ou role de l'element

Exemples :

- `homeworks-button-create`
- `homeworks-input-title`
- `homeworks-label-entry-date`
- `common-button-save`

### Elements concernes

| Element | Obligatoire    | Details                                            |
| ------- | -------------- | -------------------------------------------------- |
| Boutons | Oui            | Tous les boutons d'action                          |
| Inputs  | Oui            | Tous les champs de saisie                          |
| Labels  | Au cas par cas | Labels importants pour la comprehension de la page |

### Listes et tableaux

- Les `data-testid` doivent etre **uniques si possible** dans le DOM
- Pour les lignes d'un tableau, cibler le `<tr>` plutot que les cellules individuelles
- Pour les elements de liste, suffixer avec un identifiant unique (ex: `homeworks-row-{id}`)

## Regles de developpement

1. **Composant = test** : tout composant specifique a l'application est accompagne de son fichier `.test.tsx`
2. **Features autonomes** : aucun state partage entre features, communication via stores ou queries
3. **Librairies externes** : l'utilisation de librairies externes est a limiter et demande **toujours** une validation manuelle du developpeur
4. **Edifice d'abord** : toujours verifier si un composant/hook/util existe dans `@edifice.io/react` avant de le creer
5. **Lazy loading** : les routes sont chargees a la demande via `React.lazy`
6. **TypeScript strict** : mode strict active, tous les modeles sont types
7. **i18n** : toute chaine affichee a l'utilisateur passe par i18next
8. **Data Test ID** : tout bouton et input porte un attribut `data-testid` au format `<module>-<mot-cle>-<contexte>`
9. **JSDoc** : toute fonction, hook, composant ou type exporte est documente avec JSDoc
