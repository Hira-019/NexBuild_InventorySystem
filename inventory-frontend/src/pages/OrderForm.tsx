import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

type User = { id: number; name: string; email: string };
type Product = { id: number; name: string; product_code: string; price: string; stock: number };
type Line = { product_id: number; quantity: number };

const labelStyle = {
  display: 'flex',
  flexDirection: 'column' as const,
  gap: 6,
  fontSize: 14,
  fontWeight: 600,
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  fontSize: 16,
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  boxSizing: 'border-box' as const,
};

function OrderForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = !!id;

  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [userId, setUserId] = useState('');
  const [lines, setLines] = useState<Line[]>([{ product_id: 0, quantity: 1 }]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/users').then((r) => r.json()).then(setUsers);
    fetch('http://127.0.0.1:8000/api/products').then((r) => r.json()).then(setProducts);

    if (id) {
      fetch(`http://127.0.0.1:8000/api/orders/${id}`)
        .then((r) => r.json())
        .then((order) => {
          setUserId(String(order.user_id));
          setLines(order.items.map((i: any) => ({ product_id: i.product_id, quantity: i.quantity })));
        });
    }
  }, [id]);

  function updateLine(index: number, field: keyof Line, value: number) {
    const next = [...lines];
    next[index] = { ...next[index], [field]: value };
    setLines(next);
  }

  function addLine() {
    setLines([...lines, { product_id: 0, quantity: 1 }]);
  }

  function removeLine(index: number) {
    setLines(lines.filter((_, i) => i !== index));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();

    const url = editing
      ? `http://127.0.0.1:8000/api/orders/${id}`
      : 'http://127.0.0.1:8000/api/orders';
    const method = editing ? 'PUT' : 'POST';

    const body = editing
      ? { items: lines }
      : { user_id: Number(userId), items: lines };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((res) => {
        if (!res.ok) return res.json().then((d) => Promise.reject(d));
        return res.json();
      })
      .then(() => navigate('/orders'))
      .catch((err) => alert(err.message || 'Error'));
  }

  return (
    <div>
      <h1 className="page-title">{editing ? 'Edit Order' : 'New Order'}</h1>

      <form
        onSubmit={submit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          background: '#ffffff',
          padding: 24,
          borderRadius: 12,
          border: '1px solid #e2e8f0',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <label style={labelStyle}>
          Customer
          <select
            style={inputStyle}
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
            disabled={editing}
          >
            <option value="">-- choose a customer --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                #{u.id} — {u.name} ({u.email})
              </option>
            ))}
          </select>
        </label>

        <div style={{ fontWeight: 600 }}>Items</div>

        {lines.map((line, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <label style={{ ...labelStyle, flex: 1 }}>
              Product
              <select
                style={inputStyle}
                value={line.product_id}
                onChange={(e) => updateLine(i, 'product_id', Number(e.target.value))}
                required
              >
                <option value={0}>-- choose product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} — {p.name} ({p.product_code}) — stock {p.stock}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ ...labelStyle, width: 140 }}>
              Qty
              <input
                style={inputStyle}
                type="number"
                min={1}
                step={1}
                value={line.quantity}
                onChange={(e) => updateLine(i, 'quantity', Math.floor(Number(e.target.value)))}
                required
              />
            </label>

            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => removeLine(i)}
                style={{
                  padding: '10px 14px',
                  background: '#fecaca',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Remove
              </button>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={addLine}
          style={{
            padding: '10px 14px',
            background: '#e2e8f0',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            width: 'fit-content',
          }}
        >
          + Add another item
        </button>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button
            type="submit"
            style={{
              padding: '12px 20px',
              background: '#38bdf8',
              border: 'none',
              borderRadius: 8,
              fontSize: 16,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {editing ? 'Update Order' : 'Create Order'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/orders')}
            style={{
              padding: '12px 20px',
              background: '#e2e8f0',
              border: 'none',
              borderRadius: 8,
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default OrderForm;