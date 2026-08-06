import React, { useState, useEffect } from 'react';
import reviewApi from '../../services/reviewApi';

export default function ProductReviews({ maSanPham, maTaiKhoanCurrent = 1 }) {
    const [reviews, setReviews] = useState([]);
    const [soSao, setSoSao] = useState(5);
    const [binhLuan, setBinhLuan] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchReviews = async () => {
        try {
            const data = await reviewApi.getReviewsByProduct(maSanPham);
            setReviews(data);
        } catch (err) {
            console.error("Lỗi tải đánh giá:", err);
        }
    };

    useEffect(() => {
        if (maSanPham) {
            fetchReviews();
        }
    }, [maSanPham]);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!binhLuan.trim()) return;

        setLoading(true);
        setError('');
        try {
            const newReview = {
                maTaiKhoan: maTaiKhoanCurrent,
                maSanPham: parseInt(maSanPham),
                soSao: parseInt(soSao),
                binhLuan: binhLuan
            };
            await reviewApi.addReview(newReview);
            setBinhLuan('');
            setSoSao(5);
            fetchReviews(); 
        } catch (err) {
            // Hứng thông báo từ Backend khi khách chưa mua hàng
            setError(err.response?.data || 'Không thể gửi đánh giá, vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteReview = async (maDanhGia) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa đánh giá này không?")) {
            try {
                await reviewApi.deleteReview(maDanhGia);
                fetchReviews();
            } catch (err) {
                alert("Xóa thất bại: " + (err.response?.data || err.message));
            }
        }
    };

    return (
        <div className="mt-10 bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Đánh giá sản phẩm</h3>

            {/* Form gửi đánh giá */}
            <form onSubmit={handleSubmitReview} className="mb-8 bg-gray-50 p-4 rounded-lg border">
                <h4 className="text-md font-semibold text-gray-700 mb-2">Viết đánh giá của bạn</h4>
                
                {/* Hiển thị thông báo lỗi nếu chưa mua hàng */}
                {error && <div className="mb-3 text-sm text-red-600 bg-red-100 p-2 rounded">{error}</div>}
                
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium text-gray-600">Chọn số sao:</span>
                    <select 
                        value={soSao} 
                        onChange={(e) => setSoSao(e.target.value)}
                        className="border rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value="4">⭐⭐⭐⭐ (4/5)</option>
                        <option value="3">⭐⭐⭐ (3/5)</option>
                        <option value="2">⭐⭐ (2/5)</option>
                        <option value="1">⭐ (1/5)</option>
                    </select>
                </div>

                <textarea
                    rows="3"
                    required
                    placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
                    value={binhLuan}
                    onChange={(e) => setBinhLuan(e.target.value)}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm mb-3"
                ></textarea>

                <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition shadow text-sm disabled:opacity-50"
                >
                    {loading ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
            </form>

            {/* Danh sách đánh giá */}
            <div className="space-y-4">
                {reviews.length > 0 ? (
                    reviews.map((item) => (
                        <div key={item.maDanhGia || item.id} className="p-4 border rounded-lg bg-white shadow-sm flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-gray-800">Tài khoản #{item.maTaiKhoan}</span>
                                    <span className="text-yellow-500 text-sm">
                                        {'⭐'.repeat(item.soSao)}
                                    </span>
                                </div>
                                <p className="text-gray-600 text-sm mt-1">{item.binhLuan}</p>
                            </div>
                            
                            <button 
                                onClick={() => handleDeleteReview(item.maDanhGia || item.id)}
                                className="text-gray-400 hover:text-red-600 text-sm px-2 py-1 transition"
                                title="Xóa đánh giá"
                            >
                                🗑️ Xóa
                            </button>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 text-center py-4 text-sm">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên đánh giá!</p>
                )}
            </div>
        </div>
    );
}