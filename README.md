# 🛒 TechStore — E-Commerce Liquid Glass

<div align="center">

**Un e-commerce moderno per prodotti tech, con design ispirato al Liquid Glass di iOS 26.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Vercel-000?style=for-the-badge&logo=vercel)](https://frontend-one-sigma-91.vercel.app)
[![Backend API](https://img.shields.io/badge/⚡_API-Render-46E3B7?style=for-the-badge&logo=render)](https://e-commerce-techstore-how2.onrender.com/api/health)
[![GitHub Repo](https://img.shields.io/badge/📦_Repo-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/AleCicee/E-Commerce-TechStore)

</div>

---

## 🔗 Link

| Servizio | URL |
|----------|-----|
| **Frontend** | [frontend-one-sigma-91.vercel.app](https://frontend-one-sigma-91.vercel.app) |
| **Backend API** | [e-commerce-techstore-how2.onrender.com](https://e-commerce-techstore-how2.onrender.com/api/health) |
| **Repository** | [github.com/AleCicee/E-Commerce-TechStore](https://github.com/AleCicee/E-Commerce-TechStore) |

> ⚠️ Il backend su Render (piano gratuito) va in sleep dopo 15 minuti di inattività. La prima richiesta può richiedere ~30 secondi per il cold start.

---

## 🔐 Accesso & Login

Puoi registrare un nuovo account oppure usare le credenziali di test:

| Ruolo | Email | Password | Accesso |
|-------|-------|----------|---------|
| **Admin** | `admin@test.com` | `admin123` | Dashboard admin, gestione prodotti/sconti/ordini |
| **Utente** | `user@test.com` | `user123` | Navigazione, carrello, checkout, storico ordini |

### Come accedere
1. Vai su [**TechStore**](https://frontend-one-sigma-91.vercel.app)
2. Clicca **Accedi** nella navbar
3. Inserisci email e password
4. Se accedi come admin, vedrai il link **Admin** nella navbar

---

## ✨ Funzionalità

### 🛍️ Esperienza Utente
- **Catalogo** — 50 prodotti tech reali con immagini, suddivisi in 6 categorie (Smartphone, Laptop, Tablet, Audio, Wearable, Accessori)
- **Ricerca & Filtri** — Barra di ricerca in tempo reale, filtro per categoria, ordinamento per prezzo/nome
- **Sconti** — Badge percentuale sui prodotti scontati con prezzo originale barrato
- **Carrello** — Aggiunta/rimozione prodotti, modifica quantità, totale aggiornato (salvato nel browser)
- **Checkout** — Form con dati spedizione e pagamento simulato
- **Storico Ordini** — Visualizza i tuoi ordini con dettagli e stato di avanzamento

### 🔧 Dashboard Admin
- **Gestione Catalogo** — Crea, modifica ed elimina prodotti con upload immagine
- **Gestione Sconti** — Applica sconti percentuali con data inizio/fine
- **Gestione Ordini** — Visualizza tutti gli ordini e aggiorna lo stato (In elaborazione → Spedito → Consegnato / Annullato)

### 🎨 Design Liquid Glass
- Estetica **glassmorphism** con `backdrop-filter: blur()` e bordi semitrasparenti
- Sfondo a **gradiente mesh animato**
- Card con effetti hover (translateY + scale)
- Animazioni CSS con stagger sulla griglia prodotti
- **Fully responsive**: desktop, tablet e mobile

---

## 🏗️ Tech Stack

| Layer | Tecnologia |
|-------|-----------|
| **Frontend** | HTML5, CSS3 (Flexbox, Grid, backdrop-filter), JavaScript vanilla |
| **Backend** | Node.js, Express.js |
| **Database** | Supabase (PostgreSQL) |
| **Storage** | Supabase Storage |
| **Autenticazione** | JWT + bcrypt |
| **Deploy Frontend** | Vercel |
| **Deploy Backend** | Render |

---

## 📡 API Endpoints

Base URL: `https://e-commerce-techstore-how2.onrender.com/api`

| Metodo | Endpoint | Auth | Descrizione |
|--------|----------|------|-------------|
| `GET` | `/health` | — | Health check |
| `POST` | `/auth/register` | — | Registrazione |
| `POST` | `/auth/login` | — | Login (restituisce JWT) |
| `GET` | `/products` | — | Lista prodotti con sconti |
| `GET` | `/products/categories` | — | Categorie disponibili |
| `GET` | `/products/:id` | — | Dettaglio prodotto |
| `POST` | `/products` | Admin | Crea prodotto |
| `PUT` | `/products/:id` | Admin | Modifica prodotto |
| `DELETE` | `/products/:id` | Admin | Elimina prodotto |
| `POST` | `/upload` | Admin | Upload immagine |
| `GET` | `/discounts` | — | Sconti attivi |
| `POST` | `/discounts` | Admin | Crea sconto |
| `DELETE` | `/discounts/:id` | Admin | Elimina sconto |
| `POST` | `/orders` | User | Crea ordine |
| `GET` | `/orders/my` | User | I miei ordini |
| `GET` | `/orders/all` | Admin | Tutti gli ordini |
| `PUT` | `/orders/:id/status` | Admin | Aggiorna stato |

---

## 📂 Struttura del Progetto

```
E-Commerce/
├── backend/              # API Node.js/Express
│   ├── config/           # Configurazione Supabase
│   ├── middleware/        # Auth JWT & ruoli
│   ├── routes/           # Endpoint API (auth, products, orders, discounts, upload)
│   ├── seeds/            # Script seed (admin + 50 prodotti)
│   └── server.js         # Entry point
├── frontend/             # UI statica
│   ├── css/              # Stili (global, components, animations, pages)
│   ├── js/               # Logica (auth, products, cart, checkout, orders, admin)
│   ├── index.html        # Homepage / Vetrina
│   ├── login.html        # Login
│   ├── register.html     # Registrazione
│   ├── cart.html         # Carrello
│   ├── checkout.html     # Checkout
│   ├── orders.html       # Storico ordini
│   └── admin.html        # Dashboard admin
└── README.md
```

---

## 👤 Autore

**Alessandro Cicerchia** — [@AleCicee](https://github.com/AleCicee)

---

## 📄 Licenza

Progetto dimostrativo — uso libero per scopi educativi.
