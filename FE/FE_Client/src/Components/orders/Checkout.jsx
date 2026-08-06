import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Checkout() {
    const navigate = useNavigate();

    // Form thông tin người nhận
    const [formData, setFormData] = useState({
        hoTen: '',
        soDienThoai: '',
        diaChiGiaoHang: '',
        ghiChu: '',
        maGiamGia: '',
        phuongThucThanhToan: 'COD' // Mặc định là COD
    });

    const [loading, setLoading] = useState(false);
    const [promotions, setPromotions] = useState([]); // State lưu danh sách mã giảm giá

    // Lấy thông tin giỏ hàng tạm thời từ localStorage
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    // Lấy mã tài khoản từ localStorage (nếu có hệ thống đăng nhập, mặc định là 1 nếu test)
    const maTaiKhoan = localStorage.getItem('maTaiKhoan') ? Number(localStorage.getItem('maTaiKhoan')) : 1;

    // Gọi API lấy danh sách mã giảm giá khi load trang
    useEffect(() => {
        const fetchPromotions = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/promotions');
                // Lọc các mã chưa hết hạn (so sánh với ngày hiện tại 2026)
                const today = new Date().toISOString().split('T')[0];
                const validPromotions = response.data.filter(promo => !promo.ngayKetThuc || promo.ngayKetThuc >= today);
                setPromotions(validPromotions);
            } catch (error) {
                console.error("Lỗi tải danh sách mã giảm giá:", error);
            }
        };
        fetchPromotions();
    }, []);

    // Tính tổng tiền tạm tính
    const tongTienTamTinh = cartItems.reduce((acc, item) => acc + (item.giaBan * item.soLuong), 0);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmitCheckout = async (e) => {
        e.preventDefault();
        if (cartItems.length === 0) {
            alert("Giỏ hàng của bạn đang trống!");
            return;
        }

        try {
            setLoading(true);
            const payload = {
                maTaiKhoan: maTaiKhoan,
                hoTen: formData.hoTen,
                soDienThoai: formData.soDienThoai,
                diaChiGiaoHang: formData.diaChiGiaoHang,
                ghiChu: formData.ghiChu,
                maGiamGia: formData.maGiamGia,
                phuongThucThanhToan: formData.phuongThucThanhToan,
                items: cartItems.map(item => ({
                    maBienThe: item.maBienThe,
                    soLuong: item.soLuong
                }))
            };
console.log("Payload gửi đi:", payload);
            const response = await axios.post('http://localhost:8080/api/orders/checkout', payload);
            const data = response.data;

            alert(data.message || "Đặt hàng thành công!");

            // Xóa giỏ hàng tạm trên localStorage sau khi đặt hàng thành công
            localStorage.removeItem('cartItems');

            // Chuyển hướng sang trang Lịch sử đơn hàng để xem kết quả
            navigate('/orders');

        } catch (error) {
            alert("Lỗi đặt hàng: " + (error.response?.data || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-3xl shadow-sm mt-8 border border-slate-100">
            <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Thanh Toán Đơn Hàng</h1>

            <form onSubmit={handleSubmitCheckout} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Cột trái: Form thông tin giao hàng */}
                <div className="space-y-4">
                    <h2 className="text-lg font-bold text-slate-800 border-b pb-2">Thông tin người nhận</h2>
                    
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Họ và tên *</label>
                        <input 
                            type="text" 
                            name="hoTen" 
                            required 
                            value={formData.hoTen} 
                            onChange={handleChange}
                            placeholder="Nhập họ và tên..."
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-red-600 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Số điện thoại *</label>
                        <input 
                            type="text" 
                            name="soDienThoai" 
                            required 
                            value={formData.soDienThoai} 
                            onChange={handleChange}
                            placeholder="Nhập số điện thoại..."
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-red-600 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Địa chỉ giao hàng *</label>
                        <textarea 
                            name="diaChiGiaoHang" 
                            required 
                            rows="2"
                            value={formData.diaChiGiaoHang} 
                            onChange={handleChange}
                            placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-red-600 text-sm"
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Ghi chú đơn hàng</label>
                        <input 
                            type="text" 
                            name="ghiChu" 
                            value={formData.ghiChu} 
                            onChange={handleChange}
                            placeholder="Ghi chú thêm cho shipper..."
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-red-600 text-sm"
                        />
                    </div>

                    {/* Chọn mã giảm giá từ danh sách API */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Chọn mã giảm giá</label>
                        <select 
                            name="maGiamGia" 
                            value={formData.maGiamGia} 
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-red-600 text-sm bg-white"
                        >
                            <option value="">-- Không sử dụng mã giảm giá --</option>
                            {promotions.map((promo) => (
                                <option key={promo.maKhuyenMai} value={promo.maGiamGia}>
                                    {promo.tenChuongTrinh} - Mã: {promo.maGiamGia} (Giảm {promo.phanTramGiam * 100}%)
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Cột phải: Tóm tắt đơn hàng và phương thức thanh toán */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Tóm tắt đơn hàng</h2>
                        
                        <div className="space-y-3 max-h-48 overflow-y-auto mb-4 pr-1">
                            {cartItems.map((item, index) => (
                                <div key={index} className="flex justify-between items-center text-sm">
                                    <span className="text-slate-600 font-medium truncate w-2/3">
                                        {item.tenSanPham || "Sản phẩm"} (x{item.soLuong})
                                    </span>
                                    <span className="text-slate-900 font-bold">
                                        {(item.giaBan * item.soLuong).toLocaleString("vi-VN")} đ
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t pt-4 space-y-2">
                            <div className="flex justify-between text-base font-extrabold text-slate-900">
                                <span>Tổng thanh toán:</span>
                                <span className="text-red-600">{tongTienTamTinh.toLocaleString("vi-VN")} đ</span>
                            </div>
                        </div>

                        {/* Chọn phương thức thanh toán */}
                        <div className="mt-6">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Phương thức thanh toán:</label>
                            <div className="space-y-2">
                                <label className="flex items-center space-x-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="phuongThucThanhToan" 
                                        value="COD" 
                                        checked={formData.phuongThucThanhToan === 'COD'} 
                                        onChange={handleChange}
                                        className="text-red-600 focus:ring-red-500"
                                    />
                                    <span className="text-sm font-semibold text-slate-700">Thanh toán khi nhận hàng (COD)</span>
                                </label>

                                <label className="flex items-center space-x-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="phuongThucThanhToan" 
                                        value="ZALOPAY" 
                                        checked={formData.phuongThucThanhToan === 'ZALOPAY'} 
                                        onChange={handleChange}
                                        className="text-red-600 focus:ring-red-500"
                                    />
                                    <span className="text-sm font-semibold text-slate-700">Thanh toán trực tuyến (ZaloPay)</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-600/20 transition-all text-center block disabled:bg-slate-300"
                    >
                        {loading ? "Đang xử lý..." : "ĐẶT HÀNG NGAY"}
                    </button>
                </div>
            </form>
        </div>
    );
}