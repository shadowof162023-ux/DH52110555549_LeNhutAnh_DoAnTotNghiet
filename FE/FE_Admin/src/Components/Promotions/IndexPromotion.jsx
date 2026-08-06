import React, { useEffect, useState } from "react";
import { promotionService } from "../../services/promotionService";
import AddPromotion from "./AddPromotion";

export default function IndexPromotion() {
  const [promotions, setPromotions] = useState([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchCode, setSearchCode] = useState("");
  const [checkResult, setCheckResult] = useState(null);

  const fetchPromotions = async () => {
    try {
      const data = await promotionService.getAllPromotions();
      setPromotions(data);
    } catch (error) {
      console.error("Lỗi tải danh sách promotion:", error);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  const handleCheckCode = async (e) => {
    e.preventDefault();
    try {
      const data = await promotionService.validatePromotion(searchCode);
      setCheckResult({ success: true, data });
    } catch (err) {
      setCheckResult({
        success: false,
        message: err.response?.data || "Không tìm thấy mã",
      });
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Quản lý Khuyến Mãi</h1>
        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow"
        >
          + Thêm khuyến mãi
        </button>
      </div>

      {/* Khu vực test API check/{code} */}
      <div className="p-4 mb-6 bg-white rounded-lg shadow border">
        <h2 className="text-lg font-semibold mb-2">
          Kiểm tra mã giảm giá (Check Code)
        </h2>
        <form onSubmit={handleCheckCode} className="flex gap-2">
          <input
            type="text"
            placeholder="Nhập maGiamGia (VD: HE2026)..."
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="px-3 py-2 border rounded-md w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700"
          >
            Kiểm tra
          </button>
        </form>
        {checkResult && (
          <div
            className={`mt-4 p-4 rounded-lg border ${checkResult.success ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}
          >
            {checkResult.success ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex h-2 w-2 rounded-full bg-green-600"></span>
                  <span className="font-bold text-green-700">
                    Mã giảm giá hợp lệ!
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm bg-white p-3 rounded border border-green-100 shadow-sm">
                  <div>
                    <span className="text-gray-500">Mã:</span>{" "}
                    <strong className="text-blue-600">
                      {checkResult.data.maGiamGia}
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500">Tên chương trình:</span>{" "}
                    <span className="font-medium">
                      {checkResult.data.tenChuongTrinh}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Mức giảm:</span>{" "}
                    <span className="font-semibold text-red-600">
                      {checkResult.data.phanTramGiam * 100}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Hạn sử dụng:</span>{" "}
                    <span className="font-medium">
                      {checkResult.data.ngayKetThuc}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-semibold">Lỗi:</span>
                <span>{checkResult.message}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bảng hiển thị danh sách */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="p-4 font-semibold text-gray-600">ID</th>
              <th className="p-4 font-semibold text-gray-600">
                Tên Chương Trình
              </th>
              <th className="p-4 font-semibold text-gray-600">Mã Giảm Giá</th>
              <th className="p-4 font-semibold text-gray-600">
                Phần Trăm Giảm
              </th>
              <th className="p-4 font-semibold text-gray-600">Ngày Kết Thúc</th>
            </tr>
          </thead>
          <tbody>
            {promotions.length > 0 ? (
              promotions.map((item) => (
                <tr
                  key={item.maKhuyenMai}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-4">{item.maKhuyenMai}</td>
                  <td className="p-4 font-medium text-gray-800">
                    {item.tenChuongTrinh}
                  </td>
                  <td className="p-4 font-bold text-blue-600">
                    {item.maGiamGia}
                  </td>
                  <td className="p-4">{item.phanTramGiam * 100}%</td>
                  <td className="p-4 text-gray-600">{item.ngayKetThuc}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-500">
                  Chưa có dữ liệu khuyến mãi nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Thêm */}
      <AddPromotion
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onRefresh={fetchPromotions}
      />
    </div>
  );
}
