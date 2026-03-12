# TechStore — E-Commerce con Design Liquid Glass

Un'applicazione e-commerce completa dedicata a prodotti tecnologici, con un'estetica ispirata al design **Liquid Glass** di iOS 26. Frontend in HTML/CSS/JS vanilla, backend Node.js/Express, database Supabase (PostgreSQL).

---

## Screenshot

> **Hero**: Vetrina prodotti con effetto glassmorphism e gradiente mesh  
> **Prodotti**: Griglia di card con backdrop-filter blur, sconti in badge  
> **Admin**: Dashboard con tab per gestione catalogo, sconti e ordini

---

## Tecnologie

| Layer | Stack |
|-------|-------|
| **Frontend** | HTML5, CSS3 (Flexbox, Grid, `backdrop-filter`), JavaScript vanilla |
| **Backend** | Node.js, Express.js |
| **Database** | Supabase (PostgreSQL) |
| **Storage** | Supabase Storage (bucket `product-images`) |
| **Auth** | JWT (`jsonwebtoken`) + bcrypt |
| **Deploy** | Vercel (frontend) + Render (backend) |

---

## Struttura Progetto

```
E-Commerce/
├── backend/
│   ├── config/
│   │   └── supabase.js
│   ├── middleware/
│   │   ├── authenticate.js
│   │   └── authorizeAdmin.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── discounts.js
│   │   ├── orders.js
│   │   ├── products.js
│   │   └── upload.js
│   ├── seeds/
│   │   ├── data/
│   │   │   └── products.json    # 50 prodotti seed
│   │   ├── seedAdmin.js
│   │   └── seedProducts.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   │   ├── global.css
│   │   ├── components.css
│   │   ├── animations.css
│   │   └── pages.css
│   ├── js/
│   │   ├── config.js
│   │   ├── utils.js
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   ├── checkout.js
│   │   ├── orders.js
│   │   └── admin.js
│   ├── index.html         # Vetrina
│   ├── login.html
│   ├── register.html
│   ├── cart.html
│   ├── checkout.html
│   ├── orders.html
│   └── admin.html          # Dashboard admin
├── .gitignore
└── README.md
```

---

## Setup Locale

### 1. Prerequisiti

- Node.js >= 18
- Account [Supabase](https://supabase.com) (piano gratuito)

### 2. Configurazione Supabase

1. Crea un nuovo progetto su Supabase
2. Esegui le seguenti query SQL nell'editor SQL di Supabase:

```sql
-- Abilita uuid
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Utenti
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Prodotti
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  category TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Sconti
CREATE TABLE discounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  percentage INTEGER NOT NULL CHECK (percentage BETWEEN 1 AND 99),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Ordini
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  total NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'In elaborazione'
    CHECK (status IN ('In elaborazione', 'Spedito', 'Consegnato', 'Annullato')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Dettaglio ordini
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price_at_purchase NUMERIC(10,2) NOT NULL
);
```

3. Crea un bucket Storage chiamato `product-images` con accesso pubblico in lettura.

### 3. Backend

```bash
cd backend
cp .env.example .env
```

Compila il file `.env`:

```env
PORT=3000
SUPABASE_URL=https://tuoprogetto.supabase.co
SUPABASE_SERVICE_KEY=eyJ...tua_service_key
JWT_SECRET=una_stringa_segreta_random
FRONTEND_URL=http://localhost:5500
```

Installa dipendenze e avvia:

```bash
npm install
node server.js
```

### 4. Seed Dati

```bash
# Crea utenti admin e user di test
node seeds/seedAdmin.js

# Inserisce 50 prodotti con upload immagini su Supabase Storage
node seeds/seedProducts.js
```

### 5. Frontend

Apri la cartella `frontend/` con un server locale:

- **VS Code**: usa l'estensione Live Server → click destro su `index.html` → "Open with Live Server"
- **Alternativa**: `npx serve frontend` oppure `python -m http.server 5500 -d frontend`

> Assicurati che `FRONTEND_URL` nel `.env` corrisponda all'origine del frontend per CORS.

---

## Credenziali di Test

| Ruolo | Email | Password |
|-------|-------|----------|
| **Admin** | admin@test.com | admin123 |
| **User** | user@test.com | user123 |

---

## API Endpoints

### Auth
| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrazione utente |
| POST | `/api/auth/login` | Login utente |

### Prodotti
| Metodo | Endpoint | Auth | Descrizione |
|--------|----------|------|-------------|
| GET | `/api/products` | — | Lista prodotti (con sconti attivi) |
| GET | `/api/products/categories` | — | Lista categorie |
| GET | `/api/products/:id` | — | Dettaglio prodotto |
| POST | `/api/products` | Admin | Crea prodotto |
| PUT | `/api/products/:id` | Admin | Modifica prodotto |
| DELETE | `/api/products/:id` | Admin | Elimina prodotto |

### Upload
| Metodo | Endpoint | Auth | Descrizione |
|--------|----------|------|-------------|
| POST | `/api/upload` | Admin | Upload immagine (multipart/form-data) |

### Sconti
| Metodo | Endpoint | Auth | Descrizione |
|--------|----------|------|-------------|
| GET | `/api/discounts` | — | Sconti attivi |
| GET | `/api/discounts/all` | Admin | Tutti gli sconti |
| POST | `/api/discounts` | Admin | Crea sconto |
| DELETE | `/api/discounts/:id` | Admin | Elimina sconto |

### Ordini
| Metodo | Endpoint | Auth | Descrizione |
|--------|----------|------|-------------|
| POST | `/api/orders` | User | Crea ordine |
| GET | `/api/orders/my` | User | I miei ordini |
| GET | `/api/orders/all` | Admin | Tutti gli ordini |
| PUT | `/api/orders/:id/status` | Admin | Aggiorna stato ordine |

### Health
| Metodo | Endpoint | Descrizione |
|--------|----------|-------------|
| GET | `/api/health` | Health check |

---

## Funzionalità

### Utente
- Registrazione e login con JWT
- Vetrina prodotti con ricerca, filtri per categoria, ordinamento
- Carrello (localStorage) con quantità modificabili
- Checkout simulato con riepilogo ordine
- Storico ordini con dettagli e stato

### Admin
- Dashboard con 3 tab: Catalogo, Sconti, Ordini
- CRUD prodotti con upload immagine su Supabase Storage
- Gestione sconti (percentuale, date inizio/fine)
- Gestione ordini: aggiornamento stato (In elaborazione → Spedito → Consegnato / Annullato)

### Design
- Estetica **Liquid Glass** (iOS 26): glassmorphism con `backdrop-filter: blur()`
- Gradiente mesh animato come sfondo
- Card con effetti hover (translateY + scale)
- Animazioni CSS con stagger per la griglia prodotti
- Design completamente responsive (desktop, tablet, mobile)

---

## Deploy

### Frontend → Vercel
1. Push su GitHub
2. Collega il repo su [vercel.com](https://vercel.com)
3. Root directory: `frontend`
4. Build command: nessuno (file statici)
5. Aggiorna `API_BASE_URL` in `frontend/js/config.js` con l'URL del backend su Render

### Backend → Render
1. Collega il repo su [render.com](https://render.com)
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Aggiungi le variabili d'ambiente dal `.env`
6. Aggiorna `FRONTEND_URL` con il dominio Vercel

---

## Licenza

Progetto dimostrativo — uso libero per scopi educativi.
