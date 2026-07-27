import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllVariants, deleteVariant } from "../../services/productVariantApi";
import ProductVariantActions from "./ProductVariantActions";

export default function IndexProductVariant() {
  const [variants, setVariants] = useState([]);
  const [menu, setMenu] = useState({ visible: false, x: 0, y: 0, variant: null });
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await getAllVariants();
      const listData = Array.isArray(res) ? res : (res?.data || []);
      setVariants(listData);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu biến thể:", error);
      setVariants([]);
    }
  };

  const handleRightClick = (e, v) => {
    e.preventDefault();
    setMenu({ visible: true, x: e.clientX, y: e.clientY, variant: v });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa biến thể này?")) {
      try {
        await deleteVariant(id);
        loadData();
        setMenu({ ...menu, visible: false });
      } catch (error) {
        console.error("Lỗi khi xóa biến thể:", error);
        alert("Xóa thất bại do vướng dữ liệu liên kết!");
      }
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto" onClick={() => setMenu({ ...menu, visible: false })}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Biến thể sản phẩm</h1>
        <Link to="/product-variants/add" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition">
          + Thêm biến thể mới
        </Link>
      </div>

      <table className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="p-4 text-left">Hình ảnh</th> {/* 👉 Thêm cột tiêu đề Hình ảnh */}
            <th className="p-4 text-left">Sản phẩm gốc</th>
            <th className="p-4 text-left">Thuộc tính kỹ thuật (Động)</th>
            <th className="p-4 text-left">Giá bán</th>
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => (
            <tr key={v.maBienThe} onContextMenu={(e) => handleRightClick(e, v)} className="border-t border-slate-100 hover:bg-slate-50 cursor-context-menu">
              
              {/* 👉 Hiển thị hình ảnh của biến thể */}
              <td className="p-4">
                {v.hinhAnh ? (
                  <img 
                    src={v.hinhAnh} 
                    alt="Variant" 
                    className="w-12 h-12 object-cover rounded-xl border border-slate-200 shadow-sm" 
                  />
                ) : (
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-[10px] text-slate-400 italic border border-slate-200">
                    Không ảnh
                  </div>
                )}
              </td>

              <td className="p-4 font-medium text-slate-800">{v.product?.tenSanPham || "N/A"}</td>
              
              <td className="p-4 text-slate-600">
                {v.attributes && v.attributes.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {v.attributes.map((attr, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md border border-slate-200">
                        <strong>{attr.tenThuocTinh}:</strong> {attr.giaTri}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic">Không có thuộc tính</span>
                )}
              </td>

              <td className="p-4 font-semibold text-indigo-600">{Number(v.giaBan)?.toLocaleString()} đ</td>
            </tr>
          ))}
        </tbody>
      </table>

      {menu.visible && menu.variant && (
        <ProductVariantActions
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu({ ...menu, visible: false })}
          onEdit={() => navigate(`/product-variants/edit/${menu.variant.maBienThe}`)}
          onDelete={() => handleDelete(menu.variant.maBienThe)}
        />
      )}
    </div>
  );
}