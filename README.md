# TechStore - E-Commerce Liquid Glass

<div align="center">

E-commerce full-stack didattico e portfolio-ready, con frontend su Vercel e backend su Render.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000?style=for-the-badge&logo=vercel)](https://frontend-one-sigma-91.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render)](https://e-commerce-techstore-how2.onrender.com/api/health)
[![GitHub Repo](https://img.shields.io/badge/Repo-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/AleCicee/E-Commerce-TechStore)

</div>

## Quick Start

### Prerequisiti
- Node.js 18+
- account Supabase
- account Render e Vercel

### Setup locale
1. Clona il repository.
2. Crea `backend/.env` a partire da `backend/.env.example`.
3. Esegui da root:
	 - `npm run install:all`
	 - `npm run seed` (opzionale)
	 - `npm run start`

Backend locale su `http://localhost:3000`.

## Link Produzione

| Servizio | URL |
|---|---|
| Frontend | https://frontend-one-sigma-91.vercel.app |
| Backend Health | https://e-commerce-techstore-how2.onrender.com/api/health |
| Repository | https://github.com/AleCicee/E-Commerce-TechStore |

Nota: il backend Render (piano free) puo andare in sleep. Il frontend effettua ping automatico all'avvio per ridurre il cold start.

## Feature Principali

### Utente
- Catalogo prodotti multi-categoria
- Ricerca, filtri e ordinamento
- Sconti con prezzo originale barrato
- Carrello in localStorage
- Checkout simulato
- Storico ordini personale

### Admin
- CRUD prodotti con upload immagini
- Gestione sconti temporizzati
- Gestione stato ordini

### UI
- Design Liquid Glass / glassmorphism
- Gradiente mesh animato
- Layout responsive desktop/tablet/mobile

## Stack

| Layer | Tecnologia |
|---|---|
| Frontend | HTML, CSS, JavaScript vanilla |
| Backend | Node.js, Express |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage |
| Auth | JWT + bcrypt |
| Frontend Deploy | Vercel |
| Backend Deploy | Render |

## API Overview

Base URL: `https://e-commerce-techstore-how2.onrender.com/api`

| Metodo | Endpoint | Auth | Scopo |
|---|---|---|---|
| GET | `/health` | No | Health check |
| POST | `/auth/register` | No | Registrazione |
| POST | `/auth/login` | No | Login JWT |
| GET | `/products` | No | Lista prodotti |
| GET | `/products/categories` | No | Categorie |
| GET | `/products/:id` | No | Dettaglio prodotto |
| POST | `/products` | Admin | Crea prodotto |
| PUT | `/products/:id` | Admin | Aggiorna prodotto |
| DELETE | `/products/:id` | Admin | Elimina prodotto |
| POST | `/upload` | Admin | Upload immagine |
| GET | `/discounts` | No | Sconti attivi |
| POST | `/discounts` | Admin | Crea sconto |
| DELETE | `/discounts/:id` | Admin | Elimina sconto |
| POST | `/orders` | User | Crea ordine |
| GET | `/orders/my` | User | Ordini utente |
| GET | `/orders/all` | Admin | Ordini globali |
| PUT | `/orders/:id/status` | Admin | Aggiorna stato ordine |

## Struttura Repository (Ottimizzata)

```
E-Commerce/
├── backend/                        # API Express pronta per Render
│   ├── config/                     # Supabase + env validation
│   ├── middleware/                 # JWT/authz
│   ├── routes/                     # endpoint REST
│   ├── seeds/                      # seed utenti/prodotti
│   ├── .env.example                # template variabili ambiente
│   ├── package.json
│   └── server.js
├── frontend/                       # static app pronta per Vercel
│   ├── css/
│   ├── js/
│   ├── *.html
│   └── vercel.json
├── docs/                           # documentazione tecnica e teoria
│   └── PROGRAM_THEORY_AND_CODE_REFERENCE.md
├── scripts/
│   └── health-check.js
├── render.yaml                     # blueprint deploy Render
├── package.json                    # script root per studenti
├── .gitignore
└── README.md
```

## Script Utili

Da root:
- `npm run install:all` installa dipendenze backend
- `npm run start` avvia backend
- `npm run dev` avvia backend in watch mode
- `npm run seed` esegue seed completo
- `npm run health` esegue health check

Da `backend/`:
- `npm run setup:supabase`
- `npm run seed:admin`
- `npm run seed:products`

## Deploy Notes

### Render
- usa `render.yaml` oppure configura manualmente:
	- root dir: `backend`
	- build: `npm install`
	- start: `npm start`
	- health: `/api/health`

### Vercel
- deploy cartella `frontend`
- config headers in `frontend/vercel.json`

## Sicurezza

- Mai committare `.env`
- Versionare solo `.env.example`
- Secret in variabili ambiente Render/Vercel
- CORS con origini controllate
- Password hashate con bcrypt

## Per Studenti

Per una spiegazione completa di teoria, codice e flussi applicativi leggi:

`docs/PROGRAM_THEORY_AND_CODE_REFERENCE.md`

## Autore

Alessandro Cicerchia - https://github.com/AleCicee

## Licenza

Uso educativo e dimostrativo.
