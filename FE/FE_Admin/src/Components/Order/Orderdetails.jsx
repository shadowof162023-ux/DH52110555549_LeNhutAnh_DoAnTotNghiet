import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrderById, updateOrderStatus } from '../../services/orderService';

export default function Orderdetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchOrderDetail = async () => {
        try {
            setLoading(true);
            const data = await getOrderById(id);
            setOrder(data);
        } catch (error) {
            console.error("Lỗi tải chi tiết đơn hàng:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrderDetail();
    }, [id]);

    const handleStatusChange = async (newStatus) => {
        try {
            await updateOrderStatus(order.maDonHang, newStatus);
            alert("Cập nhật trạng thái thành công!");
            fetchOrderDetail(); 
        } catch (error) {
            alert("Cập nhật trạng thái thất bại: " + (error.response?.data || error.message));
        }
    };

    if (loading) return <div className="p-6 text-center text-gray-500">Đang tải chi tiết đơn hàng...</div>;
    if (!order) return <div className="p-6 text-center text-red-500">Không tìm thấy đơn hàng!</div>;

    const paymentMethod = order.phuongThucThanhToan || 'COD';
    const isCancelled = order.trangThaiDonHang === 'CANCELLED' || order.trangThaiDonHang === 'Đã hủy';
    const isDelivered = order.trangThaiDonHang === 'DELIVERED' || order.trangThaiDonHang === 'Đã giao';
    const isLocked = isCancelled || isDelivered;

    return (
        <div className="p-6 bg-gray-50 min-h-screen max-w-5xl mx-auto">
            <button 
                onClick={() => navigate(-1)}
                className="mb-4 text-sm text-blue-600 hover:underline flex items-center gap-1 font-medium"
            >
                ← Quay lại danh sách
            </button>

            <div className="bg-white rounded-xl shadow p-6 border border-gray-100 mb-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 mb-4 gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-gray-800">Chi tiết đơn hàng #{order.maDonHang}</h1>
                        <p className="text-sm text-gray-500">Ngày đặt: {order.ngayDatHang || order.ngayTao || 'N/A'}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-600">Trạng thái:</span>
                        <select
                            value={order.trangThaiDonHang}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            disabled={isLocked}
                            className={`border rounded-lg px-3 py-1.5 text-sm font-semibold focus:ring-2 focus:ring-blue-500 ${
                                isCancelled 
                                    ? 'bg-red-50 text-red-600 cursor-not-allowed border-red-200' 
                                    : isDelivered 
                                    ? 'bg-green-50 text-green-700 cursor-not-allowed border-green-200' 
                                    : 'bg-gray-50 text-gray-800'
                            }`}
                        >
                            <option value="Chờ xác nhận">Chờ xác nhận</option>
                            <option value="Đang chuẩn bị hàng">Đang chuẩn bị hàng</option>
                            <option value="Đang giao">Đang giao</option>
                            <option value="Đã giao">Đã giao</option>
                            <option value="Đã hủy">Đã hủy</option>
                        </select>
                    </div>
                </div>

                {isLocked && (
                    <div className={`mb-4 p-3 border text-sm rounded-lg font-medium ${
                        isCancelled ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'
                    }`}>
                        {isCancelled ? '⚠️ Đơn hàng này đã bị hủy.' : '✅ Đơn hàng này đã hoàn thành (Đã giao).'} Hệ thống đã khóa chức năng thay đổi trạng thái.
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-6 bg-gray-50 p-4 rounded-lg">
                    <div>
                        <h3 className="font-semibold text-gray-700 mb-2">📍 Thông tin giao hàng</h3>
                        <p><strong>Khách hàng:</strong> {order.hoTen || 'Khách vãng lai'}</p>
                        <p><strong>Mã tài khoản:</strong> {order.maTaiKhoan ? `#${order.maTaiKhoan}` : 'Mua không cần tài khoản'}</p>
                        <p><strong>Số điện thoại:</strong> {order.soDienThoai || 'Chưa cập nhật'}</p>
                        <p><strong>Địa chỉ:</strong> {order.diaChiGiaoHang || 'Chưa cập nhật'}</p>
                        <p><strong>Ghi chú:</strong> {order.ghiChu || 'Không có'}</p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-700 mb-2">💳 Thanh toán & Ưu đãi</h3>
                        <p className="flex items-center">
                            <strong>Phương thức:</strong> 
                            <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                paymentMethod.toUpperCase() === 'ZALOPAY' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                                {paymentMethod}
                            </span>
                        </p>
                        <p className="mt-2"><strong>Mã giảm giá:</strong> {order.maKhuyenMai || order.maGiamGia || 'Không sử dụng'}</p>
                        <p className="text-lg font-bold text-green-600 mt-4">
                            Tổng cộng: {order.tongTien?.toLocaleString()} đ
                        </p>
                    </div>
                </div>

                {/* BẢNG SẢN PHẨM MUA TRONG ĐƠN HÀNG */}
                <div className="mt-6">
                    <h3 className="font-semibold text-gray-800 mb-3 text-base">📦 Sản phẩm trong đơn hàng</h3>
                    <div className="overflow-x-auto border border-gray-200 rounded-lg">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wider border-b">
                                    <th className="p-3">Tên sản phẩm</th>
                                    <th className="p-3">Màu sắc</th>
                                    <th className="p-3 text-center">Số lượng</th>
                                    <th className="p-3 text-right">Đơn giá</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm">
                                {order.chiTietDonHangs && order.chiTietDonHangs.length > 0 ? (
                                    order.chiTietDonHangs.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="p-3 font-medium text-gray-900">
                                                {item.tenSanPham || 'Sản phẩm không tên'}
                                            </td>
                                            <td className="p-3 text-center text-gray-800">
                                                {item.soLuong}
                                            </td>
                                            <td className="p-3 text-right font-semibold text-gray-900">
                                                {Number(item.giaTaiThoidiemMua || 0).toLocaleString()} đ
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="text-center p-4 text-gray-500">
                                            Không có sản phẩm nào trong đơn hàng này.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}