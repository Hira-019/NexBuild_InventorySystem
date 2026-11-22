import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

type DashboardData = {
  total_products: number;
  in_stock: number;
  low_stock: number;
  total_orders: number;
  total_revenue: string;
  status_counts: Record<string, number>;
  low_stock_list: any[];
  top_selling: any[];
};

const cardStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: 20,
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  display: 'flex',
  flexDirection: 'column' as const,
};

const kpiRowStyle = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 };
const middleRowStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 };
const kpiValueStyle = { fontSize: 32, fontWeight: 700, color: '#0f172a', margin: '8px 0' };
const kpiLabelStyle = { fontSize: 14, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: 0.5 };

function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/dashboard')
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>Dashboard</h1>
      </div>

      <div style={kpiRowStyle}>
        <div style={cardStyle}>
          <div style={kpiLabelStyle}>Total Products</div>
          <div style={kpiValueStyle}>{data.total_products}</div>
        </div>
        <div style={cardStyle}>
          <div style={kpiLabelStyle}>Total Orders</div>
          <div style={kpiValueStyle}>{data.total_orders}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ ...kpiLabelStyle, color: '#b45309' }}>Low Stock Items</div>
          <div style={{ ...kpiValueStyle, color: '#b45309' }}>{data.low_stock}</div>
        </div>
        <div style={cardStyle}>
          <div style={kpiLabelStyle}>Revenue</div>
          <div style={kpiValueStyle}>
            Rs {Number(data.total_revenue).toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      <div style={middleRowStyle}>
        {/* Top Selling Items */}
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: 20, fontSize: 16 }}>Top Selling Items</h3>
          
          {data.top_selling.length === 0 ? (
            <p className="placeholder">No sales yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {data.top_selling.map((item) => (
                <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.product.name}</div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>Product ID: {item.product_id}</div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: '#38bdf8' }}>
                    {item.total_sold} sold
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: 24 }}>
            <Link to="/products" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600 }}>
              View All Products →
            </Link>
          </div>
        </div>

        {/* Order Overview */}
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, marginBottom: 20, fontSize: 16 }}>Order Overview</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {['draft', 'confirmed', 'packed', 'dispatched'].map((status) => (
              <div key={status} style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ fontSize: 13, color: '#64748b', textTransform: 'capitalize' }}>{status}</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{data.status_counts[status] || 0}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 24 }}>
            <Link to="/orders" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 600 }}>
              View All Orders →
            </Link>
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, marginBottom: 20, fontSize: 16 }}>Low Stock</h3>
        
        {data.low_stock_list.length === 0 ? (
          <p className="placeholder">No low stock items.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Current Stock</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.low_stock_list.map((p: any) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td style={{ color: '#b45309', fontWeight: 600 }}>{p.stock} remaining</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to={`/products/${p.id}/edit`} style={{ color: '#38bdf8', textDecoration: 'none' }}>
                      Restock
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;