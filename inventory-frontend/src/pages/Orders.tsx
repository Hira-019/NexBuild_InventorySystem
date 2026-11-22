import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

type Order = {
  id: number;
  user_id: number;
  status: string;
  total: string;
  created_at: string;
  user?: { id: number; name: string };
};

const filterRowStyle = { display: 'flex', gap: 10, marginBottom: 16 };
const inputStyle = { padding: '10px 12px', fontSize: 15, border: '1px solid #cbd5e1', borderRadius: 8, minWidth: 220 };
const selectStyle = { padding: '10px 12px', fontSize: 15, border: '1px solid #cbd5e1', borderRadius: 8 };
const actionButtonStyle = { padding: '6px 12px', border: 'none', borderRadius: 6, cursor: 'pointer', marginLeft: 6 };

function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  function loadOrders() {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    fetch(`http://127.0.0.1:8000/api/orders?${params.toString()}`)
      .then((res) => res.json())
      .then(setOrders);
  }

  useEffect(() => {
    loadOrders();
  }, [search, status]);

  function handleDelete(id: number) {
    if (!confirm('Delete this order? Stock will be returned to products.')) return;
    fetch(`http://127.0.0.1:8000/api/orders/${id}`, { method: 'DELETE' })
      .then((res) => {
        if (!res.ok) return res.json().then((d) => Promise.reject(d));
        return res.json();
      })
      .then(() => loadOrders())
      .catch((err) => alert(err.message || 'Error'));
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 className="page-title" style={{ margin: 0 }}>Orders</h1>
        <Link to="/orders/new" style={{ padding: '10px 16px', background: '#38bdf8', color: '#0f172a', borderRadius: 8, textDecoration: 'none', fontWeight: 600 }}>
          + New Order
        </Link>
      </div>

      <div style={filterRowStyle}>
        <input style={inputStyle} placeholder="Search by order or customer name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select style={selectStyle} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="draft">draft</option>
          <option value="confirmed">confirmed</option>
          <option value="packed">packed</option>
          <option value="dispatched">dispatched</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
        </select>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Status</th>
            <th>Total</th>
            <th>Date</th>
            <th style={{ textAlign: 'right' }}></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <Link to={`/orders/${order.id}`}>ORD-{String(order.id).padStart(4, '0')}</Link>
              </td>
              <td>{order.user?.name ?? `Customer #${order.user_id}`}</td>
              <td>{order.status}</td>
              <td>Rs {Math.round(Number(order.total))}</td>
              <td>{new Date(order.created_at).toLocaleDateString()}</td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <button style={{ ...actionButtonStyle, background: '#e2e8f0' }} onClick={() => navigate(`/orders/${order.id}/edit`)}>
                  Edit
                </button>
                <button style={{ ...actionButtonStyle, background: '#fecaca' }} onClick={() => handleDelete(order.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {orders.length === 0 && <p className="placeholder">No orders found.</p>}
    </div>
  );
}

export default Orders;