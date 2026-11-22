# API Endpoints

All endpoints are prefixed with `/api`.

## Users
- `GET /users` — returns customer users only (role = customer), used to populate the dropdown on the New Order form.

## Products
- `GET /products` — all products, newest first.
- `POST /products` — creates a product. Product code is forced to lowercase on save.
- `PUT /products/{id}` — updates a product. If the stock number changes, it logs an adjustment in `stock_movements` with the difference and a reason.
- `DELETE /products/{id}` — deletes a product.
- `GET /products/export` — streams a CSV of all products.
- `GET /products/low-stock` — products where stock is under 5.
- `GET /products/{id}/movements` — stock history for one product.
- `GET /stock-movements` — every stock movement across all products, newest first. Used by the Stock Movements page.

## Orders
- `GET /orders` — order list. Accepts `?search=` (matches order ID or customer name) and `?status=` for filtering. Filtering happens on the server.
- `POST /orders` — creates an order. Wrapped in a transaction: locks each product row with `lockForUpdate`, checks stock, decrements, and writes a stock movement. If any item is short, the whole order rolls back.
- `GET /orders/{id}` — order detail with items, product names, and customer name.
- `PUT /orders/{id}` — only works on draft orders. Returns the old stock to products, then deducts the new items.
- `DELETE /orders/{id}` — only works on draft or confirmed orders. Returns stock to products before deleting.
- `PATCH /orders/{id}/status` — moves the order to a new status. The controller enforces which transitions are allowed, so a client can't jump from draft to delivered. Cancelling returns stock.

## Dashboard
- `GET /dashboard` — one request that returns everything the dashboard needs: product counts, total orders, total revenue (server-calculated sum of non-cancelled orders), low-stock list, and top 3 selling products.

## Migrations
All table definitions live in `database/migrations/`.