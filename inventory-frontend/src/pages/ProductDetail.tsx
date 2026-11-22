import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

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

const buttonStyle = {
  padding: '12px 20px',
  fontSize: 16,
  background: '#38bdf8',
  color: '#0f172a',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  width: 'fit-content',
};

function ProductEditor() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [name, setName] = useState('');
  const [productCode, setProductCode] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    if (!id) return;

    fetch(`http://127.0.0.1:8000/api/products`)
      .then((res) => res.json())
      .then((data) => {
        const product = data.find((p: any) => p.id === Number(id));
        if (product) {
          setName(product.name);
          setProductCode(product.product_code);
          setPrice(String(product.price));
          setStock(String(product.stock));
        }
      });
  }, [id]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const payload = {
      name: name,
      product_code: productCode,
      price: Math.round(Number(price) / 10) * 10,
      stock: Number(stock),
    };

    const url = id
      ? `http://127.0.0.1:8000/api/products/${id}`
      : 'http://127.0.0.1:8000/api/products';

    const method = id ? 'PUT' : 'POST';

    fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(() => navigate('/products'));
  }

  return (
    <div>
      <h1 className="page-title">{id ? 'Edit Product' : 'Add Product'}</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          background: '#ffffff',
          padding: 24,
          borderRadius: 12,
          border: '1px solid #e2e8f0',
        }}
      >
        <label style={labelStyle}>
          Name
          <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        <label style={labelStyle}>
          Product Code
          <input style={inputStyle} value={productCode} onChange={(e) => setProductCode(e.target.value)} required />
        </label>

        <label style={labelStyle}>
          Price (PKR)
          <input style={inputStyle} type="number" step="10" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </label>

        <label style={labelStyle}>
          Stock
          <input style={inputStyle} type="number" value={stock} onChange={(e) => setStock(e.target.value)} required />
        </label>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" style={buttonStyle}>
            {id ? 'Update' : 'Save'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/products')}
            style={{
              padding: '12px 20px',
              fontSize: 16,
              background: '#e2e8f0',
              color: '#0f172a',
              border: 'none',
              borderRadius: 8,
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

export default ProductEditor;