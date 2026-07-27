import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // 1. Import useNavigate
import productApi from "../../services/productApi";

export default function IndexHome() {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate(); // 2. Khởi tạo hook điều hướng

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await productApi.getAllProducts();
        const listData = Array.isArray(res) ? res : (res?.data || []);
        setProducts(listData);
      } catch (error) {
        console.error("Lỗi tải danh sách sản phẩm:", error);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="bg-red-100 p-4 rounded-xl mb-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Chào khách hàng</h1>
        <p className="text-slate-600">Đây là trang chủ của client mua bán điện tử</p>
      </div>

      {/* Hiển thị danh sách sản phẩm */}
      <div className="grid grid-cols-4 gap-4">
        {products.map((p) => {
          const productId = p.maSanPham || p.id;
          return (
            <div
              key={productId}
              onClick={() => navigate(`/product/${productId}`)} // 3. Bấm vào chuyển sang trang chi tiết
              className="bg-white p-4 rounded-xl border border-slate-200 cursor-pointer hover:shadow-md transition-all"
            >
              <h3 className="font-semibold text-slate-800">{p.tenSanPham}</h3>
              {/* Bạn có thể hiển thị thêm giá hoặc ảnh gốc của sản phẩm ở đây nếu có */}
            </div>
          );
        })}
      </div>
    </div>
  );
}