import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

type OrderItem = {
  id: number;
  product_id: number;
  quantity: number;
  price_at_order: string;
  product?: { id: number; name: string; product_code: string };
};

type Order = {
  id: number;
  user_id: number;
  status: string;
  total: string;
  delivery_fee: string;
  items: OrderItem[];
  user?: { id: number; name: string };
};

const actionButtonStyle = {
  padding: '10px 16px',
  border: 'none',
  borderRadius: 8,
  fontSize: 15,
  cursor: 'pointer',
  fontWeight: 600,
};

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);

  function load() {
    fetch(`http://127.0.0.1:8000/api/orders/${id}`)
      .then((res) => res.json())
      .then((data) => setOrder(data));
  }

  useEffect(() => {
    load();
  }, [id]);

  function changeStatus(status: string) {
  if (status === 'cancelled') {
    if (!confirm('Are you sure you want to cancel this order? Stock will be returned to products.')) {
      return;
    }
  }

  fetch(`http://127.0.0.1:8000/api/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  }).then(() => load());
}

  if (!order) return <p>Loading...</p>;

  const nextStatuses: Record<string, string[]> = {
    draft: ['confirmed', 'cancelled'],
    confirmed: ['packed', 'cancelled'],
    packed: ['dispatched', 'cancelled'],
    dispatched: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  const subtotal = order.items.reduce(
    (sum, item) => sum + Number(item.price_at_order) * item.quantity,
    0
  );

  return (
    <div>
      <h1 className="page-title">Order ORD-{String(order.id).padStart(4, '0')}</h1>

      <div style={{ display: 'flex', gap: 24, marginBottom: 20, fontSize: 15 }}>
        <div>
          <strong>Customer:</strong> {order.user?.name ?? `#${order.user_id}`}
        </div>
        <div>
          <strong>Status:</strong> {order.status}
        </div>
        <div>
          <strong>Date:</strong> {new Date().toLocaleDateString()}
        </div>
      </div>

      <h3>Items</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Price of item</th>
            <th style={{ textAlign: 'right' }}>Line total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id}>
              <td>{item.product?.name ?? `Product #${item.product_id}`}</td>
              <td>{item.quantity}</td>
              <td>Rs {Math.round(Number(item.price_at_order))}</td>
              <td style={{ textAlign: 'right' }}>
                Rs {Math.round(Number(item.price_at_order) * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} style={{ textAlign: 'right', fontWeight: 600 }}>
              Subtotal
            </td>
            <td style={{ textAlign: 'right' }}>Rs {Math.round(subtotal)}</td>
          </tr>
          <tr>
            <td colSpan={3} style={{ textAlign: 'right', fontWeight: 600 }}>
              Delivery charges
            </td>
            <td style={{ textAlign: 'right' }}>Rs {Math.round(Number(order.delivery_fee))}</td>
          </tr>
          <tr>
            <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
              Total
            </td>
            <td style={{ textAlign: 'right', fontWeight: 700 }}>
              Rs {Math.round(Number(order.total))}
            </td>
          </tr>
        </tfoot>
      </table>

      <div style={{ display: 'flex', gap: 12, marginTop: 24, alignItems: 'center' }}>
        <strong>Status actions:</strong>

        {nextStatuses[order.status].map((s) => (
          <button
            key={s}
            onClick={() => changeStatus(s)}
            style={{ ...actionButtonStyle, background: s === 'cancelled' ? '#fecaca' : '#38bdf8', color: '#0f172a' }}
          >
            {s}
          </button>
        ))}

        <button
          onClick={() => navigate('/orders')}
          style={{ ...actionButtonStyle, background: '#e2e8f0', color: '#0f172a', marginLeft: 'auto' }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default OrderDetail;