# e2e — pruebas end-to-end del front

Proyecto Playwright que prueba el front de OnlysfreePage_AI en un navegador real:
carga de la home, detalle de producto, búsqueda, streamings y estado de error
controlado. La suite es **solo lectura** (GETs) y corre con `workers: 1` porque
la API limita a 60 requests/min por IP y cada página dispara varios fetch.

## Cómo correrlas

```bash
cd e2e
npm ci
npx playwright install chromium

# contra el preview local (docker-compose.qa.yml en el puerto 8081)
npm test

# contra QA (post-deploy)
E2E_BASE_URL=https://ai.onlysfree.com npm test

# contra producción (smoke manual)
E2E_BASE_URL=https://onlysfree.com npm test

# modo UI para debug
npm run test:ui
```

El export inyecta `NEXT_PUBLIC_API_URL` en build time: contra qué API pega lo
decide el build que esté sirviendo `E2E_BASE_URL`, no este proyecto.

## CI

- **QA build** (`.github/workflows/qa-build.yml`, push a `main`): corre la suite
  **después del deploy** contra `https://ai.onlysfree.com` (o `vars.QA_WEB_URL`).
  Valida lo que ve el visitante: rewrites de Apache/`.htaccess`, TLS, API y CORS
  reales. Va después del step de `buildId` para pegarle a la URL limpia. Si falla,
  el reporte queda en el artifact `e2e-report` (7 días).
- **PDN release** (`.github/workflows/pdn-release.yml`, solo manual): corre la
  suite **antes del deploy**, contra el export de producción servido en
  `http://localhost:8081` con el nginx del preview. Valida el artefacto exacto
  que se va a subir sin tocar el server; si falla, no se empaqueta ni se publica.
  También sube `e2e-report` si falla.

Para correrla localmente contra el mismo build de QA:
`docker compose -f docker-compose.qa.yml up -d --build`.

## Si cambiás una copy visible

Los selectores usan textos visibles (`Featured Models`, `Search Results for:`,
`Back`, etc.). Si cambiás una copy en `src/pages/**`, actualizá
`tests/smoke.spec.ts` en el mismo cambio.
