import React, { useEffect, useState } from "react";
import {
  getAllOrders,
  getOrderHistory,
  updateOrderStatus,
} from "../../services/orderService";
import { useNavigate } from "react-router-dom";

export default function ListOrder() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [maTaiKhoanInput, setMaTaiKhoanInput] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await getAllOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterByUser = async (e) => {
    e.preventDefault();
    if (!maTaiKhoanInput.trim()) {
      fetchOrders();
      return;
    }

    try {
      setLoading(true);
      const data = await getOrderHistory(parseInt(maTaiKhoanInput));
      setOrders(Array.isArray(data) ? data : [data]);
    } catch (error) {
      alert("Không tìm thấy đơn hàng cho tài khoản này hoặc lỗi kết nối!");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilter = () => {
    setMaTaiKhoanInput("");
    fetchOrders();
  };

  const handleStatusChange = async (maDonHang, newStatus) => {
    try {
      await updateOrderStatus(maDonHang, newStatus);
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.maDonHang === maDonHang
            ? { ...order, trangThaiDonHang: newStatus }
            : order
        )
      );
    } catch (error) {
      alert(
        "Cập nhật trạng thái thất bại: " +
          (error.response?.data || error.message)
      );
    }
  };

  const filteredOrders =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => {
          if (!o.trangThaiDonHang) return false;
          return (
            o.trangThaiDonHang.trim().toLowerCase() ===
            filterStatus.trim().toLowerCase()
          );
        });

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">
          📦 Quản lý Đơn hàng
        </h1>

        <form onSubmit={handleFilterByUser} className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Nhập mã tài khoản..."
            value={maTaiKhoanInput}
            onChange={(e) => setMaTaiKhoanInput(e.target.value)}
            className="border px-3 py-1.5 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            Lọc theo TK
          </button>
          {maTaiKhoanInput && (
            <button
              type="button"
              onClick={handleResetFilter}
              className="bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-300 transition"
            >
              Tất cả
            </button>
          )}
        </form>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          "ALL",
          "Chờ xác nhận",
          "Đang chuẩn bị hàng",
          "Đang giao",
          "Đã giao",
          "Đã hủy",
        ].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filterStatus === status
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-600 border hover:bg-gray-100"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">
          Đang tải dữ liệu đơn hàng...
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase text-xs tracking-wider">
                <th className="p-4">Mã ĐH</th>
                <th className="p-4">Mã TK</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Số điện thoại</th>
                <th className="p-4">Tổng tiền</th>
                <th className="p-4">Thanh toán</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => {
                  const isCancelled = order.trangThaiDonHang === "Đã hủy";
                  const isDelivered = order.trangThaiDonHang === "Đã giao";
                  const isLocked = isCancelled || isDelivered; // Khóa nếu đã hủy hoặc đã hoàn thành

                  return (
                    <tr
                      key={order.maDonHang}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="p-4 font-semibold text-blue-600">
                        #{order.maDonHang}
                      </td>
                      <td className="p-4 text-gray-600 font-medium">
                        {order.maTaiKhoan ? (
                          `#${order.maTaiKhoan}`
                        ) : (
                          <span className="text-gray-400 italic">Vãng lai</span>
                        )}
                      </td>
                      <td className="p-4 text-gray-800 font-medium">
                        {order.hoTen || "N/A"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {order.soDienThoai || "N/A"}
                      </td>
                      <td className="p-4 font-bold text-green-600">
                        {order.tongTien?.toLocaleString()} đ
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            order.phuongThucThanhToan === "ZALOPAY"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {order.phuongThucThanhToan || "COD"}
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          value={order.trangThaiDonHang}
                          disabled={isLocked}
                          onChange={(e) =>
                            handleStatusChange(order.maDonHang, e.target.value)
                          }
                          className={`border rounded-lg px-2 py-1 text-xs font-semibold focus:ring-2 focus:ring-blue-500 ${
                            isCancelled
                              ? "bg-red-50 text-red-600 cursor-not-allowed border-red-200"
                              : isDelivered
                              ? "bg-green-50 text-green-700 cursor-not-allowed border-green-200"
                              : "bg-gray-50 text-gray-800"
                          }`}
                        >
                          <option value="Chờ xác nhận">Chờ xác nhận</option>
                          <option value="Đang chuẩn bị hàng">
                            Đang chuẩn bị hàng
                          </option>
                          <option value="Đang giao">Đang giao</option>
                          <option value="Đã giao">Đã giao</option>
                          <option value="Đã hủy">Đã hủy</option>
                        </select>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => navigate(`/order/${order.maDonHang}`)}
                          className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-600 hover:text-white transition"
                        >
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-gray-400">
                    Không tìm thấy đơn hàng nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}