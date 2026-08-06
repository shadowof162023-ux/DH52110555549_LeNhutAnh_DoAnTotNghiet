import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const maTaiKhoan = localStorage.getItem('maTaiKhoan') ? Number(localStorage.getItem('maTaiKhoan')) : 1;

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`http://localhost:8080/api/orders/user/${maTaiKhoan}`);
                const data = response.data?.data || response.data;
                setOrders(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Lỗi khi tải lịch sử đơn hàng:", error);
                setOrders([]);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [maTaiKhoan]);

    if (loading) {
        return <div className="text-center py-20 text-slate-500 font-medium">Đang tải lịch sử đơn hàng...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto p-6 bg-slate-50 min-h-screen rounded-3xl mt-6 shadow-sm">
            <h1 className="text-2xl font-extrabold text-slate-900 mb-6 px-2">Lịch sử đơn hàng của bạn</h1>

            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm text-slate-500">
                    Bạn chưa có đơn hàng nào.
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => {
                        const ngayDatValue = order.ngayDatHang || order.ngayDat || order.ngayTao;

                        return (
                            <div key={order.maDonHang || order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                                {/* Header đơn hàng */}
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 gap-2">
                                    <div>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mã đơn hàng:</span>
                                        <span className="font-extrabold text-slate-900 ml-2">#{order.maDonHang || order.id}</span>
                                        <span className="text-xs text-slate-500 ml-4">
                                            Ngày đặt: {ngayDatValue ? new Date(ngayDatValue).toLocaleString("vi-VN") : "N/A"}
                                        </span>
                                    </div>
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200">
                                        {order.trangThaiDonHang || order.trangThai || "Chờ xử lý"}
                                    </span>
                                </div>

                                {/* Thông tin giao hàng */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
                                    <div>
                                        <p><strong className="text-slate-700">Người nhận:</strong> {order.hoTen}</p>
                                        <p><strong className="text-slate-700">Số điện thoại:</strong> {order.soDienThoai}</p>
                                    </div>
                                    <div>
                                        <p><strong className="text-slate-700">Địa chỉ:</strong> {order.diaChiGiaoHang}</p>
                                        <p><strong className="text-slate-700">Thanh toán:</strong> {order.phuongThucThanhToan || "COD"}</p>
                                    </div>
                                </div>

                                {/* Danh sách sản phẩm trong đơn */}
                                <div className="border-t pt-4 space-y-3">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chi tiết sản phẩm:</h4>
                                    {order.chiTietDonHangs && order.chiTietDonHangs.map((item) => (
                                        <div key={item.maChiTietDonHang} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl text-sm">
                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {item.productVariant?.product?.tenSanPhan || "Sản phẩm"} 
                                                    {item.productVariant?.mauSac ? ` - Màu: ${item.productVariant.mauSac}` : ""}
                                                </p>
                                                <p className="text-xs text-slate-500">Số lượng: {item.soLuong}</p>
                                            </div>
                                            <span className="font-bold text-slate-700">
                                                {Number(item.giaTaiThoidiemMua || 0).toLocaleString("vi-VN")} đ
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Tổng tiền */}
                                <div className="border-t pt-4 flex justify-between items-center">
                                    <span className="text-sm font-semibold text-slate-600">Tổng thanh toán:</span>
                                    <span className="text-lg font-extrabold text-red-600">
                                        {Number(order.tongTien || 0).toLocaleString("vi-VN")} đ
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}