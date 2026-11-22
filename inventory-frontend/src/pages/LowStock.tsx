import { useEffect, useState } from 'react';

type Product = {
  id: number;
  name: string;
  product_code: string;
  price: string;
  stock: number;
};

function LowStock() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/products/low-stock')
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, []);

  return (
    <div>
      <h1 className="page-title">Low Stock</h1>

      {products.length === 0 ? (
        <p className="placeholder">No low-stock products.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.product_code}</td>
                <td className="low-stock">{product.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default LowStock;