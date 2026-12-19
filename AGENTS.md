# Parla — repo notes

Static, no-build PWA: `index.html` (landing), `app.html` (app shell), `assets/js/app.js` (state, views, i18n), `assets/js/p2p.js` (peerjs calls), `assets/css/*`, `sw.js` (network-first for code).

## Caché y despliegue

Los `<script>` de `app.html` llevan `?v=NNN`: súbelo en cada despliegue o los navegadores seguirán con el JS viejo que GitHub Pages cachea unos minutos. `sw.js` usa `VERSION = 'parla-vNN'` y pide el código con `cache: 'no-store'` (con `ignoreSearch` al caer a la caché), así que también hay que subir esa versión al publicar. `assets/js/p2p.js` y `assets/js/vendor/peerjs.min.js` están en el precache: la pantalla de llamadas funciona sin conexión.

## Manual de uso (in-app guide)

`app.html#manual` renders a bilingual manual from `manualCopy()` / `renderManual()` in `assets/js/app.js` (container `#manualBody` is `data-no-i18n`, so copy is rebuilt on language change). Entry points: Perfil → Ayuda → "Manual de uso" (`data-go="manual"`), and the landing footer link `app.html#manual`. `manual` is in `VIEWS` and keeps Perfil highlighted in the bottom nav. Only use icon names that exist in the local `assets/fonts/icons.woff2` subset (no `rocket_launch`, `toll`, `event`, `quiz`, `menu_book`, `expand_more`, `link`).

## Administración

`ADMIN_EMAIL = 'eliecerdepablos@gmail.com'` en `assets/js/app.js`. Perfil → Cuenta muestra la fila Administración solo si `state.email` coincide; `#admin` muestra un aviso de acceso restringido en caso contrario. El panel (`renderAdmin`) calcula volumen de llamadas, pagado a anfitriones, recargado, retirado y margen desde `state.tx`, y una comisión 0/5/10/20 % que es solo proyección (`state.adminFee`). Sin backend no hay protección real: cualquiera puede escribir ese correo.

## Pantalla de acceso (primera vez)

`#accessScreen` es una capa fija dentro de `app.html` (no hay página aparte) que se muestra al abrir la app si no hay `state.wallet` y `state.entered` es falso. Pide la dirección Polygon, valida con `ADDR_RE` y al confirmar guarda la dirección, marca `entered` y entra: al panel `#admin` si es la billetera administradora, si no a `#explorar`. "Explorar sin conectar" cierra la capa y deja `entered` en true para no volver a mostrarla. El panel restringido también ofrece `data-open="access"` para reabrirla.

## Cuenta de cobro

`state.wallet` empieza vacío y se llena en la hoja `sheetWallet` (Perfil → Wallet USDC → Conectar dirección), con validación `/^0x[a-fA-F0-9]{40}$/`. `renderWallet()` pinta la forma corta con `shortAddr()` o el texto "Conectar dirección" / "Sin dirección" según idioma. Retirar USDC y copiar abren la hoja si no hay dirección. El panel de administración muestra la dirección completa con botón de copiar.

`isAdmin()` compara `state.email` con `ADMIN_EMAIL` y `state.wallet` con `ADMIN_WALLET` (`0xb8ae095350e8b141204b4bd61894be08efed54fc`), así que entrar con esa dirección Polygon desbloquea el panel, igual que el diseño de acceso sin contraseña. Los retiros siguen siendo simulados: no hay firma ni transferencia real. `assets/js/visits.js` mantiene un registro de visitas: al abrir la app (y al conectar wallet) guarda `{id de dispositivo, fecha, idioma, vista, wallet, dispositivo, zona horaria}` en `localStorage` (`parla.visits.v1`, una fila por dispositivo, máximo 200) y, si hay base de datos configurada, la reenvía con upsert PostgREST. El panel de administración muestra "Usuarios conectados" con hoy / 7 días / total y la lista de los últimos 40. Sin base de datos el panel solo ve este dispositivo y ofrece el formulario URL + clave anon de Supabase, que se guarda en `localStorage` (`parla.visits.config`) de ese navegador; nunca se escribe en el repo. La tabla esperada es `visits(id text primary key, seen_at timestamptz, lang text, view text, wallet text, device text, tz text)` con permisos de insert y select para `anon` (RLS). No se guarda IP ni nombre.

El monedero permite enviar monedas a otra persona con su dirección Polygon (botón "Enviar monedas"): descuenta el saldo, registra un movimiento `transfer` y, si hay base de datos compartida, inserta la fila en `transfers` con PostgREST (`assets/js/transfers.js`, `window.ParlaTransfers.send/incoming`). Si el insert no se puede hacer (sin base o base inalcanzable) el envío queda en una cola local (`parla.transfers.outbox`, `window.ParlaTransfers.pending`) y se reintenta con `flush()` al abrir la app con base disponible, para que las monedas que ya salieron del saldo nunca se pierdan. Al abrir la app con una wallet conectada se reclaman los envíos recibidos que no estén en `state.claimed` y se acreditan una sola vez por dispositivo. Tabla esperada: `transfers(id text primary key, sent_at timestamptz default now(), from_wallet text, to_wallet text, coins int, note text)` con insert y select para `anon`.

La URL y la clave de la base compartida se leen de `assets/js/config.js` (`window.PARLA_VISITS`) y, si el admin las guarda en el panel, mandan las de `localStorage` (`parla.visits.config`) solo en ese navegador. El SQL de las tablas `visits` y `transfers` está en `supabase/schema.sql`. Guardar la base en el panel afecta únicamente a ese navegador; para que todas las personas compartan tablas hay que rellenar `config.js`. El panel también genera un enlace de configuración (`app.html?db=<url>&key=<clave>`, o los alias `supabase`, `dbkey`, `anon`): al abrirlo en otro dispositivo, incluido el navegador de MetaMask, ese dispositivo queda conectado y los parámetros se borran de la barra de direcciones con `history.replaceState`. `index.html` reenvía esos parámetros a `app.html`. `ParlaVisits.setConfig` rechaza los valores de ejemplo (`tuproyecto`, `xxxx`, `proyecto`, `ref` como etiqueta del host, o una clave con `...`/`…`) para que un enlace sin rellenar no deje todos los dispositivos apuntando a un host inexistente, y `ParlaVisits.check()` confirma contra la tabla antes de decir que la base está conectada (distingue `auth`, `missing`, `network`). Proyecto Supabase conectado: `https://stmmszwypkkkiglgcrzz.supabase.co` con la clave publishable en `assets/js/config.js` (públicas, van al repo). Las tablas se crean con `supabase/schema.sql` desde el SQL Editor del panel; la clave pública no puede hacer DDL y la contraseña de la base nunca se guarda en el repo. El endpoint `/rest/v1/` (OpenAPI) solo acepta claves secretas, así que las comprobaciones van contra una tabla: 404 ahí significa "faltan tablas", no "clave mala". `validar.html` es una ventana aparte, sin navegación de la app, que solo valida la base: formato de la URL, si el proyecto responde, si la clave abre `visits`, si existe `transfers` y si deja escribir una visita de prueba (`validacion-parla`, reutilizada con upsert). Muestra la lista de lo que falta y, cuando todo pasa, guarda la configuración y arma el enlace `app.html?db=…&key=…`.

La cuenta administrativa no paga llamadas: `window.ParlaApp.isAdmin()` expone `isAdmin()` y tanto `updateCallClock` (llamadas a anfitriones) como `billMinute`/`updateBilling` de `assets/js/p2p.js` lo consultan para no descontar monedas; el lobby P2P y la barra de cobro muestran "Cuenta administrativa" en lugar de la ventana gratis. Como anfitrión sí se sigue cobrando la ganancia normal.

## Cuenta / correo

Perfil → Cuenta guarda `state.email` (solo localStorage, con validación y nota visible de que no es una cuenta real). No hay backend ni login: no existe pantalla de administración. Para autenticación real hace falta Supabase/Firebase y la anon key pública en el cliente.

## Run

`python3 -m http.server 12000` from the repo root (public runtime URL maps to port 12000).

## P2P test mode

Open `app.html?p2ptest=1#p2p` in two tabs/windows: canvas-generated media instead of camera/mic and a 20s free window (production free window is 300s). Create a room in one tab, join with the room code in the other. Guest is charged 20 coins at the start of each paid minute; host earns the same.

## Red de las llamadas

La señalización usa el broker público de PeerJS (`0.peerjs.com`), así que crear y unirse a salas funciona entre redes distintas con solo el código. La negociación usa la configuración por defecto de `assets/js/vendor/peerjs.min.js`: STUN de Google más los TURN gratuitos de PeerJS (`turn:eu-0.turn.peerjs.com`, `turn:us-0.turn.peerjs.com`, usuario `peerjs`). No hay TURN propio: si ese relay se satura o la red bloquea UDP, la llamada puede no cerrar ICE. Por eso `p2p.js` arma un temporizador de 25 s (`armConnectTimeout`) y, si no llega el stream remoto, muestra `connectFail` y vuelve al lobby en vez de quedarse en "Conectando…". Probar siempre con dos redes reales o una VPN antes de dar por bueno un cambio de llamadas.

## Billetera y sesión

`connectWallet(address)` guarda `state.wallet` y `state.entered` en `localStorage`, así que la pantalla de acceso (`openAccess`) solo aparece la primera vez; al recargar o reabrir la PWA la sesión sigue activa. Si existe `window.ethereum` (extensión o navegador de MetaMask) se muestran `#accessMetaMask` y `#sheetMetaMask`: `connectMetaMask` pide `eth_requestAccounts`, valida la dirección con `ADDR_RE` y llama a `connectWallet`; sin proveedor los botones quedan ocultos y el campo de pegar la dirección sigue funcionando. `accountsChanged` mantiene la dirección sincronizada. No hay firma ni transacción: solo se lee la cuenta. La única salida es Perfil → Cuenta → "Cerrar sesión" (`#closeSessionRow`, dos toques en 5 s): borra `wallet` y `entered`, deja las monedas intactas y vuelve a abrir la pantalla de acceso. Los badges `#walletStateBadge` / `#withdrawStateBadge` se ocultan cuando no hay wallet. En llamadas P2P, `p2p.js` pide un wake lock (`holdScreen`) al conectar para que la pantalla no se apague y lo libera en `cleanup`.

## Conventions

- Spanish copy is source of truth in `app.html`; English lives in the `I18N` map in `assets/js/app.js` and `data-en` attributes on the landing page.
- All assets are local (fonts, icons, avatars, peerjs). No CDN at runtime.
- Billing: 5 free minutes per P2P connection, then 20 coins/min. Coins are 0.01 USDC.

## Explore banners

Referral banner (`#referralBanner`, static markup in `app.html`) and ad slot (`adBanner()` in `app.js`, injected as the 3rd item of the host feed) are both dismissible. Dismissals persist in state as `refBannerClosed` / `adsOff` and are handled through `[data-dismiss-banner]` and `[data-ad-dismiss]`.

Invite buttons carry `.js-invite-code`, `.js-invite-copy` and `.js-invite-share` so `initReferral()` wires the explore banner and the wallet card from one place.

## Holiday free-time promos

`assets/js/promos.js` owns the P2P free window. Regular days: 5 minutes (`300s`). Holiday days (America/Mexico_City): 30 minutes (`1800s`).

- San Valentín: Feb 14
- Día de Muertos: Nov 1–2
- Navidad: Dec 24–25
- Año Nuevo: Dec 31 and Jan 1
- Día de Gracias: 4th Thursday of November (computed per year)

It also rewrites the P2P copy (banner tag, lobby title, description, hints, note) and shows the "Hoy · <holiday> · 30 min gratis" pill, in both languages. Call `ParlaPromos.applyCopy(lang)` after language changes (app.js does this in `applyLang`). `?promo=MM-DD` forces a holiday date for QA; `?p2ptest` still forces a 20s window.

## Deploy

Live: https://eliecer221.github.io/parla/ (repo `Eliecer221/parla`, branch `main`, GitHub Pages legacy build). Push to `main` to publish; URL paths are relative so the `/parla/` subpath works.

Pushing from this workspace needs the repo token: the default git credential helper for github.com maps to another account and gets a 403. Use `$Githubeliecer` (it contains the `github_pat_…` token for `Eliecer221`) and override the URL-scoped helper, then push `master:main` because the local branch is `master` and the default remote branch is `main`.

`parla-static.zip` contains the publishable files (app, landing, manifest, sw, assets). `parla.love` is registered at Porkbun and already serves the site: apex `@` -> A 185.199.108.153/109.153/110.153/111.153, `www` -> ALIAS `eliecer221.github.io`, Pages custom domain `parla.love` (CNAME file committed by GitHub) with HTTPS enforced. `eliecer221.github.io/parla` now 301s to `https://parla.love`.
