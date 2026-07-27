import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_VARIANT_URL = 'http://localhost:8080/api/product-variants';
const API_PRODUCT_URL = 'http://localhost:8080/api/products';

export default function EditProductVariant() {
  const { id: variantId } = useParams();
  const navigate = useNavigate();

  const [variant, setVariant] = useState({
    giaBan: '',
    hinhAnh: '',
    product: { maSanPham: '' },
    attributes: []
  });
  
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lấy chi tiết biến thể và danh sách sản phẩm khi load trang
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [variantRes, productsRes] = await Promise.all([
          axios.get(`${API_VARIANT_URL}/${variantId}`),
          axios.get(API_PRODUCT_URL)
        ]);

        const variantData = variantRes.data?.data || variantRes.data;
        setVariant({
          giaBan: variantData.giaBan || '',
          hinhAnh: variantData.hinhAnh || '',
          product: variantData.product || { maSanPham: '' },
          attributes: variantData.attributes || []
        });

        setProductList(productsRes.data?.data || productsRes.data || []);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu:", error);
        alert("Không thể tải thông tin biến thể hoặc danh sách sản phẩm!");
      } finally {
        setLoading(false);
      }
    };

    if (variantId) {
      fetchData();
    }
  }, [variantId]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setVariant(prev => ({ ...prev, hinhAnh: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setVariant(prev => ({ ...prev, hinhAnh: '' }));
  };

  const handleAddAttribute = () => {
    setVariant(prev => ({
      ...prev,
      attributes: [...prev.attributes, { tenThuocTinh: '', giaTri: '' }]
    }));
  };

  const handleRemoveAttribute = (index) => {
    setVariant(prev => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index)
    }));
  };

  const handleAttributeChange = (index, field, value) => {
    const newAttributes = [...variant.attributes];
    newAttributes[index][field] = value;
    setVariant(prev => ({ ...prev, attributes: newAttributes }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_VARIANT_URL}/${variantId}`, variant);
      alert("Cập nhật biến thể thành công!");
      navigate("/product-variants");
    } catch (error) {
      console.error("Lỗi khi cập nhật biến thể:", error);
      alert("Cập nhật thất bại, vui lòng kiểm tra lại!");
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500 font-medium">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-2xl mx-auto my-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">Chỉnh sửa Biến thể</h2>
        <button type="button" onClick={() => navigate("/product-variants")} className="text-slate-500 hover:text-slate-800 font-medium transition">
          ← Quay lại
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Chọn sản phẩm gốc để chuyển đổi biến thể */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Thuộc sản phẩm</label>
          <select
            value={variant.product?.maSanPham || ''}
            onChange={e => setVariant({
              ...variant,
              product: { maSanPham: Number(e.target.value) }
            })}
            className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            required
          >
            <option value="">-- Chọn sản phẩm gốc --</option>
            {productList.map(prod => (
              <option key={prod.maSanPham} value={prod.maSanPham}>
                {prod.tenSanPham} (ID: {prod.maSanPham})
              </option>
            ))}
          </select>
        </div>

        {/* Thuộc tính kỹ thuật động */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="flex justify-between items-center">
            <label className="block text-sm font-semibold text-slate-700">Thuộc tính kỹ thuật (Động)</label>
            <button type="button" onClick={handleAddAttribute} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-100 transition">
              + Thêm thuộc tính
            </button>
          </div>

          {variant.attributes.map((attr, index) => (
            <div key={index} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Tên (VD: Màu sắc)"
                value={attr.tenThuocTinh || ''}
                onChange={(e) => handleAttributeChange(index, "tenThuocTinh", e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
                required
              />
              <input
                type="text"
                placeholder="Giá trị (VD: Đen)"
                value={attr.giaTri || ''}
                onChange={(e) => handleAttributeChange(index, "giaTri", e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
                required
              />
              <button type="button" onClick={() => handleRemoveAttribute(index)} className="bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm hover:bg-red-200 transition font-bold">
                ✕
              </button>
            </div>
          ))}

          {variant.attributes.length === 0 && (
            <p className="text-xs text-slate-400 italic text-center py-2">Chưa có thuộc tính nào được thêm.</p>
          )}
        </div>

        {/* Giá bán */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Giá bán (VNĐ)</label>
          <input
            type="number"
            value={variant.giaBan || ''}
            onChange={e => setVariant({...variant, giaBan: e.target.value})}
            className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        {/* Hình ảnh biến thể */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Hình ảnh biến thể (Chọn 1 ảnh)</label>
          <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 rounded-xl" />
          
          {variant.hinhAnh && (
            <div className="relative w-28 h-28 mt-3 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 group">
              <img src={variant.hinhAnh} alt="Variant preview" className="w-full h-full object-cover" />
              <button type="button" onClick={handleRemoveImage} className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-80 hover:opacity-100 transition" title="Xóa ảnh này">
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Nút thao tác */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button type="button" onClick={() => navigate("/product-variants")} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium">
            Hủy
          </button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition">
            Cập nhật biến thể
          </button>
        </div>
      </form>
    </div>
  );
}