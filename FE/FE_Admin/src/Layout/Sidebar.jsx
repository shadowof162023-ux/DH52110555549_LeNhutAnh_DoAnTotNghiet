// src/Components/Sidebar.jsx
import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    // Dùng bg-white để tệp với Navbar, bỏ màu đỏ gắt
    <aside className="left-0 top-16 w-64 h-[calc(100vh-64px)] bg-white border-r border-slate-200 z-10 p-4">
      <ul className="space-y-2">
        <li>
          <Link
            to="/"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            {/* Thêm icon nếu có, ở đây mình để tạm */}
            <span className="ms-3">Dashboard</span>
          </Link>
        </li>
        <li>
          <Link
            to="/category"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            <span className="ms-3">Danh mục</span>
          </Link>
        </li>
         <li>
          <Link
            to="/product"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            <span className="ms-3">sản phẩm</span>
          </Link>
        </li>
         <li>
          <Link
            to="/product-variants"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            <span className="ms-3">biến thể</span>
          </Link>
        </li>
        <li>
          <Link
            to="/inventory"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            <span className="ms-3">kho</span>
          </Link>
        </li>
          <li>
          <Link
            to="/promotions"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            <span className="ms-3">khuyến mãi</span>
          </Link>
        </li>
         <li>
          <Link
            to="/order"
            className="flex items-center px-4 py-3 text-slate-700 rounded-xl hover:bg-slate-100 transition-all duration-200 font-medium"
          >
            <span className="ms-3">Đơn hàng</span>
          </Link>
        </li>
      </ul>
    </aside>
  );
}