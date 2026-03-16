# TechStore - Program Theory and Code Reference

## 1. Obiettivo del Progetto
TechStore e un'applicazione e-commerce full-stack progettata per didattica e portfolio:
- frontend statico su Vercel
- backend Node.js/Express su Render
- database e storage su Supabase
- autenticazione JWT e gestione ruoli

Questo documento descrive teoria, struttura, flussi applicativi e riferimenti ai file.

## 2. Architettura Generale
Architettura a 3 layer:
1. Presentation Layer (frontend): pagine HTML, CSS, JS vanilla.
2. Application Layer (backend): API REST Express.
3. Data Layer (Supabase): PostgreSQL + Storage bucket immagini.

Flusso richiesta tipico:
1. Il browser invia richiesta a endpoint `/api/*`.
2. Express valida input e autorizzazione.
3. Express legge/scrive su Supabase.
4. API restituisce JSON al client.

## 3. Struttura Cartelle
- `backend/`: API Node/Express.
- `backend/config/`: client Supabase + validazione env.
- `backend/middleware/`: autenticazione JWT e policy admin.
- `backend/routes/`: endpoint per auth, prodotti, ordini, sconti, upload.
- `backend/seeds/`: inizializzazione dati e utenti demo.
- `frontend/`: interfaccia utente statica deployabile su Vercel.
- `frontend/js/`: logica client-side.
- `frontend/css/`: design system e pagine.
- `docs/`: documentazione tecnica e formativa.
- `scripts/`: script di supporto (health check locale/remoto).
- `render.yaml`: blueprint deploy backend.
- `package.json` (root): script orchestrazione progetto.

## 4. Backend - Scelte Tecniche
### 4.1 Express come API Layer
Motivo: semplicità, ecosistema ricco, apprendimento rapido.

### 4.2 Supabase come BaaS
Motivo: PostgreSQL managed + storage + SDK JS semplice.

### 4.3 Sicurezza base implementata
- secret in env variables (mai hardcoded)
- CORS whitelist
- JWT firmati con `JWT_SECRET`
- password hash con bcrypt
- header hardening base (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`)

### 4.4 File di riferimento backend
- bootstrap server: `backend/server.js`
- env validation: `backend/config/env.js`
- supabase client: `backend/config/supabase.js`
- auth routes: `backend/routes/auth.js`
- products routes: `backend/routes/products.js`
- orders routes: `backend/routes/orders.js`
- discounts routes: `backend/routes/discounts.js`
- upload routes: `backend/routes/upload.js`
- auth middleware: `backend/middleware/authenticate.js`
- admin middleware: `backend/middleware/authorizeAdmin.js`

## 5. Frontend - Scelte Tecniche
### 5.1 Vanilla stack
Nessun framework: scelta didattica per capire il funzionamento reale di DOM, fetch, stato locale.

### 5.2 Stato lato client
- carrello in localStorage
- token JWT in localStorage
- utility centrali in `frontend/js/utils.js`

### 5.3 Wake-up backend on load
`frontend/js/utils.js` effettua ping a `/api/health` all'avvio per ridurre impatto del cold start Render.

### 5.4 File di riferimento frontend
- API config: `frontend/js/config.js`
- utility condivise: `frontend/js/utils.js`
- catalogo prodotti: `frontend/js/products.js`
- autenticazione UI: `frontend/js/auth.js`
- carrello: `frontend/js/cart.js`
- checkout: `frontend/js/checkout.js`
- ordini utente: `frontend/js/orders.js`
- admin panel: `frontend/js/admin.js`

## 6. Data Model (concettuale)
Entita principali:
- users(id, email, password, name, role)
- products(id, name, description, price, category, image_url)
- discounts(id, product_id, percentage, start_date, end_date)
- orders(id, user_id, total, status, shipping_data, payment_data)
- order_items(id, order_id, product_id, quantity, unit_price)

Relazioni:
1. `users` 1-N `orders`
2. `orders` 1-N `order_items`
3. `products` 1-N `order_items`
4. `products` 1-N `discounts`

## 7. Autenticazione e Autorizzazione
### 7.1 JWT flow
1. Login/Register genera token con payload user.
2. Client salva token.
3. Richieste protette inviano `Authorization: Bearer <token>`.
4. Middleware verifica firma e scadenza.

### 7.2 RBAC
- role `user`: operazioni utente
- role `admin`: operazioni catalogo/sconti/ordini globali

## 8. Deploy e Delivery
### 8.1 Vercel (frontend)
- deploy statico da cartella `frontend/`
- headers in `frontend/vercel.json`

### 8.2 Render (backend)
- deploy da `backend/`
- start command `npm start`
- health check `/api/health`
- blueprint disponibile in `render.yaml`

### 8.3 GitHub best practices adottate
- `.env` esclusi dal versionamento
- `.env.example` versionato per onboarding
- script root per standardizzare comandi
- documentazione separata per uso portfolio + studio

## 9. Comandi Operativi
Da root progetto:
1. `npm run install:all`
2. `npm run start`
3. `npm run seed`
4. `npm run health`

Da backend:
1. `npm run dev`
2. `npm run seed:admin`
3. `npm run seed:products`
4. `npm run setup:supabase`

## 10. Possibili Evoluzioni (Roadmap)
1. Test automatici (unit + integration + e2e).
2. Rate limit e helmet completo.
3. Migrazione a TypeScript.
4. CI GitHub Actions (lint/test/security scan).
5. Observability (structured logs + error tracking).
6. Caching read endpoints e paginazione prodotti.

## 11. Glossario rapido
- CORS: policy browser per controllare origini consentite.
- JWT: token firmato per autenticazione stateless.
- Bcrypt: algoritmo per hash password.
- Cold start: ritardo iniziale di servizi che vanno in sleep.
- RBAC: controllo accessi basato sui ruoli.

## 12. Conclusione
TechStore e pensato per essere leggibile, deployabile e formativo.
La codebase e adatta a:
- portfolio GitHub
- demo su cloud (Vercel + Render)
- studio full-stack per studenti
