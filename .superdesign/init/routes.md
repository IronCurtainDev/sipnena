# Routes

Router: `apps/web/src/router.tsx` (TanStack Router, lazyRouteComponent).

## NenaLoka onboarding (rootRoute, full-bleed)

| Path                 | Component                                                                     |
| -------------------- | ----------------------------------------------------------------------------- |
| `/create-account`    | English-only entry (former `/welcome-language` removed)                       |
| `/create-account`    | `apps/web/src/routes/create-account.tsx` → `CreateAccountScreen`              |
| `/login`             | `apps/web/src/routes/login.tsx` → `NenaLokaLoginScreen`                       |
| `/preparing-courses` | `apps/web/src/routes/preparing-courses.tsx` → `PreparingCoursesLoadingScreen` |

## Legacy auth (authLayout / AuthLayout)

`/signup`, `/verify-email`, `/forgot-password`, `/reset-password`

## App (appLayout, requireSession)

`/account`, `/files`, `/admin`, `/organizations`, …

Home `/` currently redirects signed-out users toward `/create-account` / landing CTAs.
