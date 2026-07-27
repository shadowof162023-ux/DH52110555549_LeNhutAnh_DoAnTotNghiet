import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById, updateProduct } from "../../services/productService";
import { getCategories } from "../../services/categoryService";

export default function EditProduct() {
  const { id } = useParams(); // Lấy mã sản phẩm từ URL (ví dụ: /product/edit/1)
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState({
    tenSanPham: "",
    thuongHieu: "",
    moTaChiTiet: "",
    hinhAnhDaiDien: "",
    category: {
      maDanhMuc: "",
    },
  });

  // Tải danh sách danh mục và thông tin sản phẩm cần sửa khi component được load
  useEffect(() => {
    fetchCategories();
    fetchProductDetail();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
    }
  };

  const fetchProductDetail = async () => {
    try {
      const res = await getProductById(id);
      // Đảm bảo dữ liệu category luôn có cấu trúc { maDanhMuc: ... } để không bị lỗi undefined
      setProduct({
        ...res.data,
        category: {
          maDanhMuc: res.data.category ? res.data.category.maDanhMuc : "",
        },
      });
    } catch (error) {
      console.error("Lỗi khi tải thông tin sản phẩm:", error);
    }
  };

  // Hàm xử lý khi người dùng chọn hình ảnh mới (Base64)
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProduct({ ...product, hinhAnhDaiDien: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProduct(id, product);
      alert("Cập nhật sản phẩm thành công!");
      navigate("/product"); // Quay về trang danh sách sản phẩm
    } catch (error) {
      console.error("Lỗi khi cập nhật sản phẩm:", error);
      alert("Cập nhật thất bại!");
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        {/* Tiêu đề và nút Trở lại */}
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <h1 className="text-2xl font-bold text-slate-800">
            Chỉnh sửa Sản phẩm
          </h1>
          <button
            type="button"
            onClick={() => navigate("/product")}
            className="text-sm bg-slate-100 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-200 transition font-medium"
          >
            ← Trở lại
          </button>
        </div>

        {/* Form chỉnh sửa */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Tên sản phẩm
            </label>
            <input
              type="text"
              value={product.tenSanPham || ""}
              onChange={(e) =>
                setProduct({ ...product, tenSanPham: e.target.value })
              }
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nhập tên sản phẩm..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Thương hiệu
              </label>
              <input
                type="text"
                value={product.thuongHieu || ""}
                onChange={(e) =>
                  setProduct({ ...product, thuongHieu: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Nhập thương hiệu..."
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Danh mục
              </label>
              <select
                value={product.category.maDanhMuc || ""}
                onChange={(e) =>
                  setProduct({
                    ...product,
                    category: { maDanhMuc: e.target.value },
                  })
                }
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.maDanhMuc} value={cat.maDanhMuc}>
                    {cat.tenDanhMuc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Thay đổi hình ảnh đại diện
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 rounded-xl"
            />
            <div className="mt-3">
              <p className="text-xs text-slate-500 mb-1">
                Hình ảnh hiện tại / xem trước:
              </p>
              <img
                src={
                  product.hinhAnhDaiDien || "https://via.placeholder.com/150"
                }
                alt="Product Preview"
                className="w-20 h-20 object-cover rounded-xl border border-slate-200 shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Mô tả chi tiết
            </label>
            <textarea
              rows="3"
              value={product.moTaChiTiet || ""}
              onChange={(e) =>
                setProduct({ ...product, moTaChiTiet: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nhập mô tả sản phẩm..."
            />
          </div>

          {/* Nhóm nút bấm */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate("/product")}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition font-medium"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}