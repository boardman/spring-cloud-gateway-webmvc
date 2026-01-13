import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stockQuantity: '',
    category: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProducts();
      setProducts(data);
      setError('');
    } catch (err) {
      setError('Failed to load products: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterByCategory = async (category) => {
    if (!category) {
      loadProducts();
      return;
    }
    try {
      setLoading(true);
      const data = await apiService.getProductsByCategory(category);
      setProducts(data);
      setError('');
    } catch (err) {
      setError('Failed to filter products: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await apiService.createProduct({
        ...newProduct,
        price: parseFloat(newProduct.price),
        stockQuantity: parseInt(newProduct.stockQuantity),
      });
      setNewProduct({ name: '', description: '', price: '', stockQuantity: '', category: '' });
      setShowForm(false);
      loadProducts();
    } catch (err) {
      setError('Failed to create product: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await apiService.deleteProduct(id);
        loadProducts();
      } catch (err) {
        setError('Failed to delete product: ' + err.message);
      }
    }
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setCategoryFilter(category);
    filterByCategory(category);
  };

  const categories = [...new Set(products.map(p => p.category))];

  if (loading && products.length === 0) {
    return <div style={styles.loading}>Loading products...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Products</h2>
        <div style={styles.actions}>
          <select
            value={categoryFilter}
            onChange={handleCategoryChange}
            style={styles.select}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button onClick={() => setShowForm(!showForm)} style={styles.addButton}>
            {showForm ? 'Cancel' : 'Add Product'}
          </button>
        </div>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {showForm && (
        <form onSubmit={handleCreate} style={styles.form}>
          <input
            type="text"
            placeholder="Product Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            style={styles.input}
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            style={styles.input}
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Price"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            style={styles.input}
            required
          />
          <input
            type="number"
            placeholder="Stock Quantity"
            value={newProduct.stockQuantity}
            onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: e.target.value })}
            style={styles.input}
            required
          />
          <input
            type="text"
            placeholder="Category"
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            style={styles.input}
            required
          />
          <button type="submit" style={styles.submitButton}>Create Product</button>
        </form>
      )}

      <div style={styles.grid}>
        {products.map((product) => (
          <div key={product.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.category}>{product.category}</span>
              <button
                onClick={() => handleDelete(product.id)}
                style={styles.deleteButton}
              >
                Delete
              </button>
            </div>
            <h3 style={styles.productName}>{product.name}</h3>
            <p style={styles.description}>{product.description}</p>
            <div style={styles.details}>
              <span style={styles.price}>${product.price?.toFixed(2)}</span>
              <span style={styles.stock}>Stock: {product.stockQuantity}</span>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && !loading && (
        <p style={styles.empty}>No products found</p>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  title: {
    margin: 0,
    color: '#333',
  },
  actions: {
    display: 'flex',
    gap: '10px',
  },
  select: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
  },
  addButton: {
    backgroundColor: '#28a745',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    flex: '1',
    minWidth: '120px',
  },
  submitButton: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
  },
  card: {
    backgroundColor: 'white',
    padding: '16px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  category: {
    backgroundColor: '#e9ecef',
    color: '#495057',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    padding: '4px 8px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  productName: {
    margin: '0 0 8px 0',
    color: '#333',
  },
  description: {
    margin: '0 0 12px 0',
    color: '#666',
    fontSize: '14px',
  },
  details: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    color: '#28a745',
    fontWeight: 'bold',
    fontSize: '18px',
  },
  stock: {
    color: '#666',
    fontSize: '14px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    color: '#666',
  },
  error: {
    color: '#dc3545',
    marginBottom: '16px',
  },
  empty: {
    textAlign: 'center',
    color: '#666',
    padding: '40px',
  },
};

export default Products;
