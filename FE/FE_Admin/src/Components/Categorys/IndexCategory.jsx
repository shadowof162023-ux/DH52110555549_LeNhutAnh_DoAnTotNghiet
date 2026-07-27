import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCategories, deleteCategory } from "../../services/categoryService"; // Điều chỉnh đường dẫn service nếu cần

export default function IndexCategory() {
  const [categories, setCategories] = useState([]);
  const [menu, setMenu] = useState({ visible: false, x: 0, y: 0, category: null });
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await getCategories();
      const listData = Array.isArray(res) ? res : (res?.data || []);
      setCategories(listData);
    } catch (error) {
      console.error("Lỗi khi tải danh sách danh mục:", error);
      setCategories([]);
    }
  };

  const handleRightClick = (e, cat) => {
    e.preventDefault();
    setMenu({ visible: true, x: e.clientX, y: e.clientY, category: cat });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này không?")) {
      try {
        await deleteCategory(id);
        loadData();
        setMenu({ ...menu, visible: false });
      } catch (error) {
        console.error("Lỗi khi xóa danh mục:", error);
        alert("Xóa thất bại do vướng dữ liệu liên kết!");
      }
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto" onClick={() => setMenu({ ...menu, visible: false })}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Danh mục</h1>
        <Link to="/category/add" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition font-medium">
          + Thêm danh mục mới
        </Link>
      </div>

      <table className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <thead className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
          <tr>
            <th className="p-4 text-left">Hình ảnh</th>
            <th className="p-4 text-left">Tên danh mục</th>
            <th className="p-4 text-left">Mô tả</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
          {categories.length === 0 ? (
            <tr>
              <td colSpan="3" className="p-6 text-center text-slate-400 italic">
                Chưa có danh mục nào.
              </td>
            </tr>
          ) : (
            categories.map((cat) => {
              const catId = cat.id || cat.maDanhMuc;
              return (
                <tr 
                  key={catId} 
                  onContextMenu={(e) => handleRightClick(e, cat)} 
                  className="hover:bg-slate-50 cursor-context-menu transition"
                >
                  {/* Hình ảnh */}
                  <td className="p-4">
                    {cat.hinhAnh ? (
                      <img 
                        src={`http://localhost:8080/uploads/${cat.hinhAnh}`} 
                        alt={cat.tenDanhMuc} 
                        className="w-12 h-12 object-cover rounded-xl border border-slate-200 shadow-sm" 
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-[10px] text-slate-400 italic border border-slate-200">
                        Không ảnh
                      </div>
                    )}
                  </td>

                  {/* Tên danh mục */}
                  <td className="p-4 font-semibold text-slate-900">{cat.tenDanhMuc}</td>

                  {/* Mô tả */}
                  <td className="p-4 text-slate-500 max-w-md truncate">
                    {cat.moTaDanhMuc || "Chưa có mô tả"}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Menu chuột phải hiển thị động tại vị trí click */}
      {menu.visible && menu.category && (
        <div
          style={{ top: menu.y, left: menu.x }}
          className="absolute z-50 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 w-40 text-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              const id = menu.category.id || menu.category.maDanhMuc;
              setMenu({ ...menu, visible: false });
              navigate(`/category/edit/${id}`);
            }}
            className="w-full text-left px-4 py-2.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 font-medium flex items-center gap-2 transition"
          >
            ✏️ Sửa danh mục
          </button>
          <button
            onClick={() => {
              const id = menu.category.id || menu.category.maDanhMuc;
              handleDelete(id);
            }}
            className="w-full text-left px-4 py-2.5 text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2 transition border-t border-slate-100"
          >
            🗑️ Xóa danh mục
          </button>
        </div>
      )}
    </div>
  );
}