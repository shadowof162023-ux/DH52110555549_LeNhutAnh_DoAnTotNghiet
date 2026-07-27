import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProducts, deleteProduct } from "../../services/productService";
import ProductActions from "./ProductActions";

export default function IndexProduct() {
  const [products, setProducts] = useState([]);
  const [menu, setMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    product: null,
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu sản phẩm:", error);
    }
  };

  const handleRightClick = (e, prod) => {
    e.preventDefault();
    setMenu({ visible: true, x: e.clientX, y: e.clientY, product: prod });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
      try {
        await deleteProduct(id);
        loadData();
        setMenu({ ...menu, visible: false });
      } catch (error) {
        console.error("Lỗi khi xóa sản phẩm:", error);
        alert("Xóa thất bại do vướng dữ liệu liên kết!");
      }
    }
  };

  return (
    <div
      className="p-8 max-w-6xl mx-auto"
      onClick={() => setMenu({ ...menu, visible: false })}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Sản phẩm</h1>
        <Link
          to="/product/add"
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          + Thêm sản phẩm
        </Link>
      </div>

      <table className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="p-4 text-left">Hình ảnh</th>
            <th className="p-4 text-left">Tên sản phẩm</th>
            <th className="p-4 text-left">Thương hiệu</th>
            <th className="p-4 text-left">Danh mục</th>
            <th className="p-4 text-left">Mô tả chi tiết</th>
          </tr>
        </thead>
        <tbody>
          {products.map((prod) => (
            <tr
              key={prod.maSanPham}
              onContextMenu={(e) => handleRightClick(e, prod)}
              className="border-t border-slate-100 hover:bg-slate-50 cursor-context-menu"
            >
              {/* Cột hiển thị hình ảnh sản phẩm */}
              <td className="p-4">
                <img
                  src={prod.hinhAnhDaiDien ? prod.hinhAnhDaiDien : "https://via.placeholder.com/150"}
                  alt={prod.tenSanPham}
                  className="w-12 h-12 object-cover rounded-xl border border-slate-200 shadow-sm"
                  onError={(e) => { e.target.src = "https://via.placeholder.com/150"; }}
                />
              </td>
              <td className="p-4 font-semibold text-slate-800">{prod.tenSanPham}</td>
              <td className="p-4 text-slate-600">{prod.thuongHieu}</td>
              <td className="p-4 text-slate-600">
                {prod.category ? prod.category.tenDanhMuc : "Chưa có"}
              </td>
              <td className="p-4 text-slate-500 truncate max-w-xs">{prod.moTaChiTiet}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {menu.visible && menu.product && (
        <ProductActions
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu({ ...menu, visible: false })}
          onEdit={() => {
            if (menu.product && menu.product.maSanPham) {
              navigate(`/product/edit/${menu.product.maSanPham}`);
            } else {
              alert("Lỗi: Không tìm thấy ID sản phẩm!");
            }
          }}
          onDelete={() => handleDelete(menu.product.maSanPham)}
        />
      )}
    </div>
  );
}