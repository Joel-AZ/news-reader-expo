# News Reader

App móvil de lectura de noticias construida con **Expo SDK 54 + React Native + TypeScript**. Permite explorar noticias, marcar favoritas, ver autor y comentarios por post.

## Stack

- **Expo Router** — navegación file-based con tabs y rutas dinámicas
- **Zustand** + `persist` (AsyncStorage) — estado global con cache TTL e hidratación
- **Axios** — cliente HTTP con base URL a `jsonplaceholder.org`
- **i18n-js** — traducciones ES / EN con switch en runtime
- **Yup** — validación de formularios (login / register)
- **expo-image** — imágenes con cache y transición
- **TypeScript** estricto, path aliases con `@/*`

## APIs

Backend público: [jsonplaceholder.org](https://jsonplaceholder.org)

| Recurso | Endpoint |
|---|---|
| Noticias | `GET /posts`, `GET /posts/:id` |
| Usuarios | `GET /users`, `GET /users/:id` |
| Comentarios | `GET /comments`, `GET /comments/:id` |

Los listados completos se cachean 5 minutos en cada store. Los detalles caen sobre el cache primero y van a red si no están.

## Features

- **Auth** mock con persistencia: login + register + logout. Cuentas registradas se guardan en AsyncStorage.
- **Home**: lista de noticias con búsqueda, chips de categoría, featured card y pull-to-refresh.
- **News detail**: hero con parallax, autor tappable (avatar + @username), contenido y sección de comentarios.
- **Comentarios**: filtro por orden (más recientes / antiguos / más largos), avatar + nombre + tiempo, tap al usuario abre su perfil.
- **User detail**: contacto (tel / mail / web con `Linking` + fallback de error), empresa, dirección.
- **Favoritos**: persistencia local de ids favoriteados, tab dedicado.
- **Perfil**: stats (favoritos, categorías exploradas, idioma), preferencias estilo iOS, sign out destructivo.
- **i18n**: ES / EN con switcher inline, persiste la elección.

## Estructura

```
app/                  rutas (expo-router)
├── (tabs)/           tabs: index, favorites, profile
├── auth/             login, register
├── news/[id].tsx     detalle de noticia
└── users/[id].tsx    detalle de usuario (solo navegable desde autor o comentarios)

api/                  clientes axios (news, users, comments)
components/
├── common/           Avatar, Button, Input, SearchBar, CategoryChips, LanguageSwitcher, BrandMark
└── news/             NewsListItem, FeaturedCard, CompactNewsCard, AnimatedCard, CommentsSection, FavoriteButton
constants/            theme (tokens), categories, mockCredentials
dictionary/           es.ts, en.ts, index.ts (i18n)
helpers/              dates, text, validators, links
models/               news, user, comment, auth
providers/            AppProviders
stores/               auth, news, users, comments, favorites, locale (Zustand)
```

## Setup

Requiere Node 20+ y `yarn`.

```bash
yarn install
yarn ios       # iOS simulator
yarn android   # Android emulator
yarn web       # navegador
```

Otros scripts:

```bash
yarn type-check   # tsc --noEmit
yarn lint         # expo lint
yarn test         # jest
```

## Credenciales demo

Disponibles en [constants/mockCredentials.ts](constants/mockCredentials.ts):

| Email | Password |
|---|---|
| `demo@news.app` | `123456` |
| `test@news.app` | `test1234` |

También se puede registrar una cuenta nueva desde la pantalla de signup.

## Patrones a tener en cuenta

### Código

- Cada store define `reset()`; `auth.logout()` los limpia en cadena más `favorites.clear()`.
- Listas grandes (`FlatList`) usan `memo` en row components + `useCallback` en `renderItem` / `keyExtractor` + virtualización tuneada (`initialNumToRender`, `windowSize`, `removeClippedSubviews` solo en Android).
- Las imágenes pasan por `expo-image` para cache automático.
- Los textos no entran al código: viven en `dictionary/es.ts` y `dictionary/en.ts`.
- **Auth gating en root layout**: `app/_layout.tsx` usa `useSegments()` y redirige `/auth/*` ↔ `/` según `isAuthenticated`. No se "protegen" rutas en cada screen.
- **Cache TTL repetido en stores**: news / users / comments siguen el mismo shape — `lastFetchedAt`, `force?: boolean`, `hasHydrated`, `partialize` para no persistir status/error.
- **Tokens de diseño centralizados**: nada hardcoded — todo viene de `constants/theme.ts` (`colors`, `spacing`, `radius`, `typography`, `shadows`).
- **Errores como keys de i18n**: stores y validators (Yup) guardan keys (`login.errors.required`), no strings. El render traduce.
- **`Linking` con fallback**: usar siempre `helpers/links.ts:openLink()` en vez de `Linking.openURL` directo — evita unhandled promises y muestra alert localizado si el simulador no puede abrir el esquema.
- **Path aliases `@/*`** configurados en `tsconfig.json` — evitar imports relativos largos.

### Visual

- **Listas agrupadas estilo iOS**: card redondeada (`radius.lg` + `border`) con rows + `hairlineWidth` divider alineado al texto (no al icono). Patrón en profile, user detail.
- **Stagger animation** con `AnimatedCard` para la entrada de items: delay = `index * 60ms` capped a 240ms, `useNativeDriver: true` para no bloquear el JS thread.
- **Pressed states** con `Pressable` y la función `({ pressed }) => [...]`: cambios sutiles (opacity 0.94, scale 0.995, o background `colors.surface`).
- **Hero con parallax** en news detail: `Animated.ScrollView` + interpolate sobre `scrollY` para `translateY` / `scale` / `opacity` de la imagen.
- **Empty states consistentes**: icon `Ionicons` (28-36px, muted) + título + hint. Mismo shape en favorites, comments, search.
- **Avatar fallback**: `components/common/Avatar.tsx` muestra inicial del nombre sobre fondo `primary` cuando no hay foto. Tamaño configurable.
- **Color `danger` para acciones destructivas**: sign out usa `borderColor` + label en rojo en vez de fondo sólido.
