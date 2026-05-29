# Routes Frontend

## Routes legacy (AngularJS)

| Route legacy            | Action         | Controller          | Description                   |
| ----------------------- | -------------- | ------------------- | ----------------------------- |
| `#/` (default)          | library        | MainController      | Explorer / liste des cahiers  |
| `#/view-homeworks/:id`  | viewNotebook   | NotebookController  | Affiche un cahier (semaine)   |
| `#/edit-homeworks/:id`  | editNotebook   | NotebookController  | Edite un cahier               |
| `#/create-homeworks`    | createNotebook | MainController      | Creation d'un cahier          |

## Routes cible (React)

| Route React        | Composant      | Route legacy equivalente |
| ------------------ | -------------- | ------------------------ |
| `/`                | Explorer       | route par defaut         |
| `/id/:resourceId`  | NotebookRoute  | `#/view-homeworks/:id`   |

## Redirections de retrocompatibilite

| Ancien format (hash)    | Nouveau format    |
| ----------------------- | ----------------- |
| `#/view-homeworks/:id`  | `/id/:id`         |
| `#/edit-homeworks/:id`  | `/id/:id`         |
| `#/create-homeworks`    | `/`               |
