import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createVariant } from "../../services/productVariantApi";
import { getProducts } from "../../services/productService";

export default function AddProductVariant() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);

  const [variant, setVariant] = useState({
    sku: "", // Giữ giá trị rỗng ngầm định nếu backend yêu cầu bắt buộc, hoặc có thể bỏ qua
    giaBan: "",
    hinhAnh: "",
    product: { maSanPham: "" },
    attributes: [{ tenThuocTinh: "", giaTri: "" }]
  });

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Lỗi tải danh sách sản phẩm:", err));
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setVariant((prev) => ({ ...prev, hinhAnh: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setVariant((prev) => ({ ...prev, hinhAnh: "" }));
  };

  const handleAddAttribute = () => {
    setVariant((prev) => ({
      ...prev,
      attributes: [...prev.attributes, { tenThuocTinh: "", giaTri: "" }]
    }));
  };

  const handleRemoveAttribute = (index) => {
    setVariant((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index)
    }));
  };

  const handleAttributeChange = (index, field, value) => {
    const newAttributes = [...variant.attributes];
    newAttributes[index][field] = value;
    setVariant((prev) => ({ ...prev, attributes: newAttributes }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createVariant(variant);
      alert("Thêm biến thể thành công!");
      navigate("/product-variants");
    } catch (error) {
      console.error("Lỗi khi thêm biến thể:", error);
      alert("Thêm thất bại!");
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <h1 className="text-2xl font-bold text-slate-800">Thêm mới Biến thể sản phẩm</h1>
          <button type="button" onClick={() => navigate("/product-variants")} className="text-sm bg-slate-100 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-200 transition font-medium">
            ← Trở lại
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Sản phẩm gốc</label>
            <select
              value={variant.product.maSanPham}
              onChange={(e) => setVariant({ ...variant, product: { maSanPham: e.target.value } })}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">-- Chọn sản phẩm gốc --</option>
              {products.map((prod) => (
                <option key={prod.maSanPham} value={prod.maSanPham}>
                  {prod.tenSanPham}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-semibold text-slate-700">Thuộc tính kỹ thuật (Động tùy theo loại hàng)</label>
              <button type="button" onClick={handleAddAttribute} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-100 transition">
                + Thêm thuộc tính
              </button>
            </div>

            {variant.attributes.map((attr, index) => (
              <div key={index} className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Tên (VD: Màu sắc, Kích thước...)"
                  value={attr.tenThuocTinh}
                  onChange={(e) => handleAttributeChange(index, "tenThuocTinh", e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Giá trị (VD: Đen, 55 inch...)"
                  value={attr.giaTri}
                  onChange={(e) => handleAttributeChange(index, "giaTri", e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
                  required
                />
                {variant.attributes.length > 1 && (
                  <button type="button" onClick={() => handleRemoveAttribute(index)} className="bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm hover:bg-red-200 transition font-bold">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Giá bán (VNĐ)</label>
            <input
              type="number"
              value={variant.giaBan}
              onChange={(e) => setVariant({ ...variant, giaBan: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nhập giá bán..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Hình ảnh biến thể (Chỉ chọn 1 ảnh)</label>
            <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 rounded-xl" />

            {variant.hinhAnh && (
              <div className="relative w-28 h-28 mt-3 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 group">
                <img src={variant.hinhAnh} alt="Preview" className="w-full h-full object-cover" />
                <button type="button" onClick={handleRemoveImage} className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-80 hover:opacity-100 transition">
                  ✕
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => navigate("/product-variants")} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition font-medium">
              Hủy
            </button>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition">
              Thêm mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}