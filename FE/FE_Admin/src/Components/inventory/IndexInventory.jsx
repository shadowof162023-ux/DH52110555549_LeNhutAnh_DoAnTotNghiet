import { useEffect, useState } from "react";
import { getAllInventory, updateInventory, getAllProductVariants } from "../../services/inventoryApi";
import InventoryActions from "./InventoryActions";

export default function IndexInventory() {
  const [inventoryList, setInventoryList] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [menu, setMenu] = useState({ visible: false, x: 0, y: 0, item: null });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [soLuongTonMoi, setSoLuongTonMoi] = useState("");
  const [viTriMoi, setViTriMoi] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [invRes, varRes] = await Promise.all([
        getAllInventory(),
        getAllProductVariants()
      ]);

      const invData = Array.isArray(invRes) ? invRes : (invRes?.data || []);
      const varData = Array.isArray(varRes) ? varRes : (varRes?.data || []);

      setInventoryList(invData);
      setVariants(varData);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  const combinedData = variants.map((variant, index) => {
    const variantId = variant.id || variant.bienTheId || variant.maBienThe || index;
    
    // Ép kiểu Number khi so sánh để tìm chính xác bản ghi kho tương ứng
    const inv = inventoryList.find((i) => 
      Number(i.maBienThe) === Number(variantId) || 
      Number(i.id) === Number(variantId) || 
      Number(i.bienTheId) === Number(variantId)
    );
    
    let attributesText = "Mặc định";
    const attrs = variant.attributes || variant.thuocTinhs;
    if (Array.isArray(attrs) && attrs.length > 0) {
      attributesText = attrs.map(attr => {
        const key = attr.tenThuocTinh || attr.name || "Thuộc tính";
        const val = attr.giaTriThuocTinh || attr.value || "";
        return `${key}: ${val}`;
      }).join(" / ");
    }

    return {
      uniqueKey: `${variantId}-${index}`,
      id: variantId,
      maBienThe: variantId,
      tenSanPham: variant.product?.tenSanPham || variant.tenSanPham || variant.ten || "Sản phẩm không tên",
      hinhAnh: variant.hinhAnh || variant.imageUrl,
      thuocTinh: attributesText,
      soLuongTon: inv ? inv.soLuongTon : 0,
      viTriTrongKho: inv?.viTriTrongKho ? inv.viTriTrongKho : "Chưa phân khu"
    };
  });

  const handleRightClick = (e, item) => {
    e.preventDefault();
    setMenu({ visible: true, x: e.clientX, y: e.clientY, item });
  };

  const handleOpenModal = (item) => {
    setSelectedVariant(item);
    setSoLuongTonMoi(item.soLuongTon);
    setViTriMoi(item.viTriTrongKho === "Chưa phân khu" ? "" : item.viTriTrongKho);
    setIsModalOpen(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVariant || selectedVariant.id === undefined) {
      alert("Không tìm thấy định danh biến thể!");
      return;
    }

    try {
      const targetId = selectedVariant.id;

      await updateInventory(targetId, {
        maBienThe: Number(targetId),
        soLuongTon: Number(soLuongTonMoi),
        viTriTrongKho: viTriMoi
      });

      alert("Cập nhật kho thành công!");
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      console.error("Lỗi khi cập nhật kho:", error);
      alert("Cập nhật kho thất bại!");
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-500 font-medium">Đang tải dữ liệu tồn kho...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto" onClick={() => setMenu({ ...menu, visible: false })}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Quản lý Kho hàng</h1>
      </div>

      <table className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="p-4 text-left">Hình ảnh</th>
            <th className="p-4 text-left">Sản phẩm & Phân loại</th>
            <th className="p-4 text-left">Vị trí trong kho</th>
            <th className="p-4 text-left">Số lượng tồn</th>
            <th className="p-4 text-center">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {combinedData.map((item) => (
            <tr 
              key={item.uniqueKey} 
              onContextMenu={(e) => handleRightClick(e, item)}
              className="border-t border-slate-100 hover:bg-slate-50 transition cursor-context-menu"
            >
              <td className="p-4">
                {item.hinhAnh ? (
                  <img src={item.hinhAnh} alt="" className="w-12 h-12 object-cover rounded-xl border border-slate-200" />
                ) : (
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">Không ảnh</div>
                )}
              </td>
              <td className="p-4">
                <div className="font-bold text-slate-800">{item.tenSanPham}</div>
                <div className="text-xs text-indigo-600 font-medium mt-0.5 bg-indigo-50 inline-block px-2 py-0.5 rounded-md">
                  {item.thuocTinh}
                </div>
              </td>
              <td className="p-4 text-slate-600">
                {item.viTriTrongKho === "Chưa phân khu" ? (
                  <span className="text-slate-400 italic">Chưa phân khu</span>
                ) : (
                  item.viTriTrongKho
                )}
              </td>
              <td className="p-4 font-bold text-emerald-600 text-lg">
                {item.soLuongTon}
              </td>
              <td className="p-4 text-center">
                <button
                  type="button"
                  onClick={() => handleOpenModal(item)}
                  className="bg-indigo-50 text-indigo-600 px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-indigo-100 transition"
                >
                  Cập nhật kho
                </button>
              </td>
            </tr>
          ))}

          {combinedData.length === 0 && (
            <tr>
              <td colSpan="5" className="p-8 text-center text-slate-400 italic">
                Chưa có biến thể sản phẩm nào trong hệ thống.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {menu.visible && menu.item && (
        <InventoryActions
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu({ ...menu, visible: false })}
          onEdit={() => handleOpenModal(menu.item)}
        />
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Cập nhật Kho: {selectedVariant?.tenSanPham}
              </h3>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="mb-4 text-xs bg-slate-50 p-2.5 rounded-xl text-slate-600 border border-slate-200">
              Phân loại: <span className="font-semibold text-indigo-600">{selectedVariant?.thuocTinh}</span>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Số lượng tồn mới</label>
                <input
                  type="number"
                  value={soLuongTonMoi}
                  onChange={(e) => setSoLuongTonMoi(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Vị trí trong kho</label>
                <input
                  type="text"
                  value={viTriMoi}
                  onChange={(e) => setViTriMoi(e.target.value)}
                  placeholder="VD: Kệ A1, Tầng 2..."
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition text-sm"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}