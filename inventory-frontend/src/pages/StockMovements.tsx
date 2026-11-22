import { useEffect, useState } from 'react';

type Movement = {
  id: number;
  product_id: number;
  type: string;
  quantity: number;
  reason: string | null;
  created_at: string;
  product?: { id: number; name: string };
  user?: { id: number; name: string };
};

function StockMovements() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/products')
      .then((r) => r.json())
      .then(setProducts);

    fetch('http://127.0.0.1:8000/api/stock-movements')
      .then((r) => r.json())
      .then(setMovements);
  }, []);

  const filteredMovements = selectedProduct
    ? movements.filter((m) => m.product_id === Number(selectedProduct))
    : movements;

  return (
    <div>
      <h1 className="page-title">Stock Movements</h1>

      <div style={{ marginBottom: 16 }}>
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
          style={{ padding: '10px 12px', fontSize: 15, border: '1px solid #cbd5e1', borderRadius: 8, minWidth: 260 }}
        >
          <option value="">All Products</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              #{p.id} — {p.name} ({p.product_code})
            </option>
          ))}
        </select>
      </div>

      {filteredMovements.length === 0 ? (
        <p className="placeholder">No movements recorded.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Type</th>
              <th>Change</th>
              <th>Reason</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {filteredMovements.map((m) => (
              <tr key={m.id}>
                <td>{new Date(m.created_at).toLocaleString()}</td>
                <td>{m.product?.name ?? `Product #${m.product_id}`}</td>
                <td>{m.type}</td>
                <td style={{ color: m.quantity > 0 ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                  {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                </td>
                <td>{m.reason ?? '—'}</td>
                <td>{m.user?.name ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default StockMovements;