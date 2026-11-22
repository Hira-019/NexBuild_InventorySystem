# Small Business Inventory and Order Management

Operations system for a retailer to manage products, stock, and orders.
Frontend: React + TypeScript (Vite). Backend: Laravel REST API.

## Stack
- React 18 + TypeScript
- Laravel (PHP 8)
- SQLite (MySQL ready via .env)
- PHPUnit

## Features
- Product catalogue: create, edit, delete, CSV export. Low stock shows amber badge.
- Stock movements: every change logs reason, user, and timestamp. Editing a product's stock automatically writes an adjustment row.
- Orders: draft → confirmed → packed → dispatched → delivered, or cancelled.
- Transactions: order creation locks product rows to prevent overselling.
- Price snapshots: order items save price_at_order so historical orders don't change.
- Dashboard: fetches from /api/dashboard. Revenue is calculated on the server.

## Setup

Backend:
1. cd inventory.app
2. composer install
3. cp .env.example .env
4. php artisan key:generate
5. php artisan migrate
6. php artisan serve

Frontend (second terminal):
1. cd inventory-frontend
2. npm install
3. npm run dev

API: http://127.0.0.1:8000
Frontend: http://localhost:5173

## Accounts
No login screen yet. Seeded users for testing:
- admin@test.com / password (admin)
- sara@test.com / password (customer)

## Tests
php artisan test --filter=StockIntegrityTest

Three tests covering overselling, cancellation double-restocking, and manual stock adjustments.

## Docs
- [Database diagram](docs/relationship-diagram.md)
- [API endpoints](docs/api-endpoints.md)