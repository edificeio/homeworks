# Audit des routes — Backend & Frontend

> Généré depuis : `legacy/homeworks`

---

## Routes backend Java

**20 routes** dans `src/main/java`

| Méthode | Chemin | Méthode Java | Classe |
|---------|--------|-------------|--------|
| -- GET | `/homeworks` | `view` | `HomeworksController` |
| OK POST | `/homeworks` | `?` | `HomeworksController` |
| OK DELETE | `/homeworks/:id` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entries/recurrence` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entries/recurrence/delete` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entries/repeat` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entries/repeat/delete` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entry` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entry/delete` | `?` | `HomeworksController` |
| OK GET | `/homeworks/:id/entry/status` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/entry/status` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/recover` | `?` | `HomeworksController` |
| OK PUT | `/homeworks/:id/trash` | `?` | `HomeworksController` |
| OK GET | `/homeworks/get/:id` | `?` | `HomeworksController` |
| OK GET | `/homeworks/list` | `?` | `HomeworksController` |
| -- GET | `/homeworks/share/json/:id` | `?` | `HomeworksController` |
| -- PUT | `/homeworks/share/json/:id` | `?` | `HomeworksController` |
| -- PUT | `/homeworks/share/remove/:id` | `?` | `HomeworksController` |
| -- PUT | `/homeworks/share/resource/:id` | `?` | `HomeworksController` |

---

## Appels HTTP frontend TypeScript

**17 appels distincts** dans `src/main/resources/public/ts`

| Méthode | Chemin | Fichier |
|---------|--------|---------|
| OK POST | `/homeworks` | `model/notebook.ts` |
| OK DELETE | `/homeworks/:param` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entries/recurrence` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entries/recurrence/delete` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entries/repeat` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entries/repeat/delete` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entry` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entry/delete` | `model/notebook.ts` |
| OK GET | `/homeworks/:param/entry/status` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/entry/status` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/recover` | `model/notebook.ts` |
| OK PUT | `/homeworks/:param/trash` | `model/notebook.ts` |
| OK GET | `/homeworks/get/:param` | `model/notebook.ts` |
| OK GET | `/homeworks/list` | `behaviours.ts` |
| -- GET | `/userbook/preference/homeworks` | `model/preference.ts` |
| -- PUT | `/userbook/preference/homeworks` | `model/preference.ts` |

---

## Synthèse

| | Nombre |
|---|---|
| Routes backend | 20 |
| Appels frontend distincts | 17 |
| Correspondances (OK) | 15 |
| Routes backend sans appel frontend | 5 |
| Appels frontend sans route backend | 2 |

### Routes backend non appelées par le frontend

- `GET /homeworks`
- `GET /homeworks/share/json/:x`
- `PUT /homeworks/share/json/:x`
- `PUT /homeworks/share/remove/:x`
- `PUT /homeworks/share/resource/:x`

### Appels frontend sans route backend identifiée

- `GET /userbook/preference/homeworks`
- `PUT /userbook/preference/homeworks`
