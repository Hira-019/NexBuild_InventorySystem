import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

type Product = {
  id: number;
  name: string;
  product_code: string;
  price: string;
  stock: number;
};

const headerRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 16,
};

const rightGroupStyle = {
  display: 'flex',
  gap: 10,
};

const addButtonStyle = {
  padding: '10px 16px',
  background: '#38bdf8',
  color: '#0f172a',
  borderRadius: 8,
  textDecoration: 'none',
  fontWeight: 600,
};

const exportButtonStyle = {
  padding: '10px 16px',
  background: '#e2e8f0',
  color: '#0f172a',
  borderRadius: 8,
  textDecoration: 'none',
  fontWeight: 600,
};

const deleteSelectedStyle = {
  padding: '10px 16px',
  background: '#dc2626',
  color: '#ffffff',
  border: 'none',
  borderRadius: 8,
  fontWeight: 600,
  cursor: 'pointer',
};

const actionButtonStyle = {
  padding: '6px 12px',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  marginLeft: 6,
};

function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const navigate = useNavigate();

  function loadProducts() {
    fetch('http://127.0.0.1:8000/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setSelected([]);
      });
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function toggleSelect(id: number) {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else {
      setSelected([...selected, id]);
    }
  }

  function toggleSelectAll() {
    if (selected.length === products.length) {
      setSelected([]);
    } else {
      setSelected(products.map((p) => p.id));
    }
  }

  function handleDelete(id: number) {
    if (!confirm('Delete this product?')) return;
    fetch(`http://127.0.0.1:8000/api/products/${id}`, { method: 'DELETE' }).then(() => loadProducts());
  }

  function handleDeleteSelected() {
    if (!confirm(`Delete ${selected.length} product(s)?`)) return;
    Promise.all(
      selected.map((id) => fetch(`http://127.0.0.1:8000/api/products/${id}`, { method: 'DELETE' }))
    ).then(() => loadProducts());
  }

  return (
    <div>
      <div style={headerRowStyle}>
        <h1 className="page-title" style={{ margin: 0 }}>
          Products
        </h1>

        <div style={rightGroupStyle}>
          {selected.length > 0 && (
            <button style={deleteSelectedStyle} onClick={handleDeleteSelected}>
              Delete selected ({selected.length})
            </button>
          )}

          <a href="http://127.0.0.1:8000/api/products/export" style={exportButtonStyle}>
            Export CSV
          </a>

          <Link to="/products/new" style={addButtonStyle}>
            + Add Product
          </Link>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th style={{ width: 40 }}>
              <input
                type="checkbox"
                checked={products.length > 0 && selected.length === products.length}
                onChange={toggleSelectAll}
              />
            </th>
            <th>ID</th>
            <th>Name</th>
            <th>Code</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}></th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selected.includes(product.id)}
                  onChange={() => toggleSelect(product.id)}
                />
              </td>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.product_code}</td>
              <td>Rs {Math.round(Number(product.price) / 10) * 10}</td>
              <td>{product.stock}</td>
              <td>
                {product.stock < 5 ? (
                  <span className="low-stock">Low</span>
                ) : (
                  <span style={{ color: '#16a34a' }}>OK</span>
                )}
              </td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                <button
                  style={{ ...actionButtonStyle, background: '#e2e8f0' }}
                  onClick={() => navigate(`/products/${product.id}/edit`)}
                >
                  Edit
                </button>
                <button
                  style={{ ...actionButtonStyle, background: '#fecaca' }}
                  onClick={() => handleDelete(product.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Products;