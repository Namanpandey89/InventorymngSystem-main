# Inventra System

Production-ready full-stack **Inventory & Order Management System** built with React, FastAPI, PostgreSQL, and Docker.

## Features

- **Product Management** — CRUD with unique SKU validation (HTTP 409 on duplicates)
- **Customer Management** — CRUD with unique email validation (HTTP 409 on duplicates)
- **Order Management** — Create orders with automatic inventory reduction
- **Inventory Tracking** — Real-time stock levels, low-stock alerts, prevent negative inventory
- **Dashboard** — Summary stats and inventory overview
- **API Documentation** — Auto-generated Swagger/OpenAPI at `/docs`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite |
| Backend | Python FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Containerization | Docker & Docker Compose |
| Deployment | Vercel (frontend), Render (backend), Neon (database) |

## Project Structure

```
inventory-management-system/
├── frontend/
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── styles.css
│       ├── pages/            # Dashboard, Products, Customers, Orders
│       ├── components/       # Sidebar, Modal, LoadingSpinner
│       ├── services/         # API client (api.js)
│       └── hooks/            # useAsyncData, useToast
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── pytest.ini
│   └── app/
│       ├── main.py
│       ├── config.py
│       ├── exceptions.py
│       ├── models/           # product, customer, order
│       ├── schemas/          # product, customer, order, dashboard
│       ├── routes/           # products, customers, orders, dashboard
│       ├── services/         # product, customer, order, dashboard
│       ├── repositories/     # product, customer, order
│       ├── database/         # database.py
│       └── tests/            # test_business_rules.py, conftest.py
├── docker-compose.yml
├── render.yaml
├── .env.example
└── README.md
```

## Quick Start (Docker)

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Start all services:

```bash
docker compose up --build
```

3. Access the application:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Set DATABASE_URL, SECRET_KEY, and ENVIRONMENT in backend/.env
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend dev server: http://localhost:5173

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | Application secret key |
| `ENVIRONMENT` | `development` or `production` |
| `BACKEND_CORS_ORIGINS` | Comma-separated allowed origins |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL |

## API Endpoints

### Products
- `GET /api/products` — List all products
- `GET /api/products/{id}` — Get product
- `POST /api/products` — Create product
- `PUT /api/products/{id}` — Update product
- `DELETE /api/products/{id}` — Delete product

### Customers
- `GET /api/customers` — List all customers
- `GET /api/customers/{id}` — Get customer
- `POST /api/customers` — Create customer
- `PUT /api/customers/{id}` — Update customer
- `DELETE /api/customers/{id}` — Delete customer

### Orders
- `GET /api/orders` — List all orders
- `GET /api/orders/{id}` — Get order
- `POST /api/orders` — Create order

### Dashboard
- `GET /api/dashboard/stats` — Dashboard statistics

## Business Rules

- Product **SKU** must be unique → HTTP 409 on duplicate
- Customer **email** must be unique → HTTP 409 on duplicate
- Order quantity must be **greater than zero**
- Order creation **automatically reduces** product stock
- **Insufficient stock** returns HTTP 409: `"Insufficient stock available"`
- Inventory cannot go **below zero**

## Tests

```bash
cd backend
pip install -r requirements.txt
pytest app/tests/ -v
```

Test coverage:
- Product creation
- Duplicate SKU validation
- Customer creation
- Duplicate email validation
- Order creation
- Inventory reduction
- Insufficient stock validation

## Deployment

### Database — Neon PostgreSQL

1. Create a project at [neon.tech](https://neon.tech)
2. Copy the connection string
3. Convert to SQLAlchemy format: `postgresql+psycopg://user:pass@host/db?sslmode=require`

### Backend — Render

1. Connect your GitHub repository
2. Use `render.yaml` or configure manually:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Set environment variables: `DATABASE_URL`, `SECRET_KEY`, `ENVIRONMENT=production`, `BACKEND_CORS_ORIGINS`

### Frontend — Vercel

1. Import repository at [vercel.com](https://vercel.com)
2. Set **Root Directory** to `frontend`
3. Set environment variable: `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy

## Database Schema

### products
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| name | VARCHAR(120) | NOT NULL |
| sku | VARCHAR(64) | UNIQUE, INDEX |
| description | TEXT | |
| price | NUMERIC(10,2) | NOT NULL |
| stock_quantity | INTEGER | NOT NULL, DEFAULT 0 |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### customers
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| name | VARCHAR(120) | NOT NULL |
| email | VARCHAR(255) | UNIQUE, INDEX |
| phone | VARCHAR(40) | |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### orders
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| customer_id | INTEGER | FK → customers.id, INDEX |
| total_amount | NUMERIC(10,2) | NOT NULL |
| created_at | TIMESTAMP | |

### order_items
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY |
| order_id | INTEGER | FK → orders.id, INDEX |
| product_id | INTEGER | FK → products.id, INDEX |
| quantity | INTEGER | NOT NULL |
| price_at_purchase | NUMERIC(10,2) | NOT NULL |

## License

MIT
