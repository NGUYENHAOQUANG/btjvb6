import { useState, useEffect } from 'react'
import './App.css'

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: Category | null;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/products/categories')
      ]);
      
      if (!prodRes.ok || !catRes.ok) {
        throw new Error('Server returned an error');
      }

      const prodData = await prodRes.json();
      const catData = await catRes.json();
      
      // Đảm bảo dữ liệu trả về là mảng để tránh lỗi .map()
      setProducts(Array.isArray(prodData) ? prodData : []);
      setCategories(Array.isArray(catData) ? catData : []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setProducts([]);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('price', price);
    formData.append('categoryId', categoryId);
    if (imageFile) formData.append('imageFile', imageFile);

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    try {
      await fetch(url, {
        method: method,
        body: formData
      });
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price.toString());
    setCategoryId(product.category?.id.toString() || '');
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setName('');
    setPrice('');
    setCategoryId('');
    setImageFile(null);
  };

  const getBadgeClass = (catName: string) => {
    if (catName === 'Laptop') return 'badge badge-blue';
    if (catName === 'Smartphone') return 'badge badge-green';
    return 'badge badge-purple';
  };

  return (
    <div className="app">
      <nav className="nav">
        <a href="#" className="brand">🛒 ReactManager</a>
        <div className="nav-links" style={{color: 'white'}}>
          Connected to Spring Boot & MySQL
        </div>
      </nav>

      <div className="container">
        <div className="page-header">
          <h1>📦 Quản Lý Sản Phẩm</h1>
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
            ＋ Thêm Sản Phẩm
          </button>
        </div>

        {loading ? (
          <div className="loading">Đang tải dữ liệu...</div>
        ) : (
          <div className="card">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tên</th>
                  <th>Giá (VNĐ)</th>
                  <th>Hình Ảnh</th>
                  <th>Danh Mục</th>
                  <th>Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, index) => (
                  <tr key={p.id}>
                    <td>{index + 1}</td>
                    <td style={{fontWeight: 600}}>{p.name}</td>
                    <td className="price">{p.price.toLocaleString()}</td>
                    <td>
                      {p.image ? (
                        <img src={`/uploads/${p.image}`} className="product-img" alt={p.name} />
                      ) : (
                        <div className="product-img" style={{background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px'}}>No Image</div>
                      )}
                    </td>
                    <td>
                      <span className={getBadgeClass(p.category?.name || '')}>
                        {p.category?.name || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-warning btn-sm" onClick={() => openEditModal(p)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editingProduct ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Tên sản phẩm</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Giá (VNĐ)</label>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Danh mục</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                  <option value="">Chọn danh mục</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Hình ảnh</label>
                <input type="file" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </div>
              <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
                <button type="submit" className="btn btn-primary" style={{flex: 1}}>
                  {editingProduct ? 'Cập Nhật' : 'Lưu'}
                </button>
                <button type="button" className="btn" style={{background: '#ccc'}} onClick={() => setShowModal(false)}>
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
