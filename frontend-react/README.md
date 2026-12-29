# frontend-react

The React version of [`frontend`](../frontend), with the same pages, URLs and look.

## Running it

```sh
npm install
npm run dev
```

It uses port 5173, like the Vue app, because the API only accepts requests from
`http://localhost:5173`. Run one of them at a time.

Other scripts: `npm run build` (also checks the types), `npm run lint` and
`npm run format`.

## Coming from the Vue app

The folders match, so `src/app/box/pages/box/PokemonCard.vue` is
`PokemonCard.tsx` in the same place.

| Vue                              | React                                       |
| -------------------------------- | ------------------------------------------- |
| `composables/`                   | `hooks/`                                    |
| `emit('retry')`                  | `onRetry`                                   |
| `v-model`                        | `value` and `onValueChange`                 |
| `v-model:open`                   | `open` and `onOpenChange`                   |
| `provide` / `inject`             | contexts from `createRequiredContext`       |
| `{ name: 'box' }` route links    | `routes.box()` from `src/shared/lib/routes` |
| Vue Router                       | React Router                                |
| Reka UI, vue-sonner              | Radix UI, sonner                            |
| shared refs, such as the session | Zustand stores                              |
