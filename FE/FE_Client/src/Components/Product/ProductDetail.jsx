import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { addToCartApi } from '../../services/cartApi';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [variants, setVariants] = useState([]);
    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);

    const maTaiKhoan = 1; // ID tài khoản đang đăng nhập (tạm định mức)

    // State cho phần Đánh giá (Reviews)
    const [reviews, setReviews] = useState([]);
    const [soSao, setSoSao] = useState(5);
    const [binhLuan, setBinhLuan] = useState('');
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState('');

    // State phục vụ cho việc Sửa bình luận
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [editSoSao, setEditSoSao] = useState(5);
    const [editBinhLuan, setEditBinhLuan] = useState('');

    const productId = id || 5;

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                setLoading(true);
                
                const productRes = await axios.get(`http://localhost:8080/api/products/${productId}`);
                const productData = productRes.data?.data || productRes.data;
                setProduct(productData);

                const variantsRes = await axios.get(`http://localhost:8080/api/product-variants/product/${productId}`);
                const variantsData = variantsRes.data?.data || variantsRes.data;
                const listVariants = Array.isArray(variantsData) ? variantsData : [];
                setVariants(listVariants);

                if (listVariants.length > 0) {
                    const firstVariant = listVariants[0];
                    setSelectedVariant(firstVariant);
                    
                    const initialAttrs = {};
                    if (Array.isArray(firstVariant.attributes)) {
                        firstVariant.attributes.forEach(attr => {
                            initialAttrs[attr.tenThuocTinh] = attr.giaTri;
                        });
                    }
                    setSelectedAttributes(initialAttrs);
                }
            } catch (error) {
                console.error("Lỗi khi tải chi tiết sản phẩm:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
        fetchReviews();
    }, [id]);

    // Lấy danh sách đánh giá, map tên tài khoản và lọc duy nhất 1 bình luận / 1 tài khoản nếu cần
    const fetchReviews = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/reviews/product/${productId}`);
            let listReviews = res.data?.data || res.data;
            if (!Array.isArray(listReviews)) listReviews = [];

            const accountsRes = await axios.get(`http://localhost:8080/api/accounts`);
            let listAccounts = accountsRes.data?.data || accountsRes.data;
            if (!Array.isArray(listAccounts)) listAccounts = [];

            let reviewsWithNames = listReviews.map(review => {
                const matchedAccount = listAccounts.find(acc => acc.maTaiKhoan === review.maTaiKhoan);
                return {
                    ...review,
                    tenTaiKhoan: matchedAccount ? matchedAccount.hoTen : `Tài khoản #${review.maTaiKhoan}`
                };
            });

            // Đảm bảo mỗi tài khoản chỉ hiển thị 1 bình luận duy nhất (lấy cái mới nhất nếu bị trùng)
            const uniqueReviewsMap = new Map();
            reviewsWithNames.forEach(item => {
                // Nếu chưa có hoặc ưu tiên đánh giá có mã lớn hơn (mới hơn)
                if (!uniqueReviewsMap.has(item.maTaiKhoan) || item.maDanhGia > uniqueReviewsMap.get(item.maTaiKhoan).maDanhGia) {
                    uniqueReviewsMap.set(item.maTaiKhoan, item);
                }
            });
            const uniqueReviews = Array.from(uniqueReviewsMap.values());

            setReviews(uniqueReviews);
        } catch (err) {
            console.error("Lỗi tải đánh giá:", err);
        }
    };

    // Gửi đánh giá mới
    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!binhLuan.trim()) return;

        setReviewLoading(true);
        setReviewError('');
        try {
            const newReview = {
                maTaiKhoan: maTaiKhoan,
                maSanPham: parseInt(productId),
                soSao: parseInt(soSao),
                binhLuan: binhLuan
            };
            await axios.post('http://localhost:8080/api/reviews/add', newReview);
            setBinhLuan('');
            setSoSao(5);
            fetchReviews();
        } catch (err) {
            setReviewError(err.response?.data || 'Không thể gửi đánh giá, vui lòng thử lại.');
        } finally {
            setReviewLoading(false);
        }
    };

    // Bật chế độ sửa bình luận
    const handleStartEdit = (item) => {
        setEditingReviewId(item.maDanhGia || item.id);
        setEditSoSao(item.soSao);
        setEditBinhLuan(item.binhLuan);
    };

    // Hủy sửa
    const handleCancelEdit = () => {
        setEditingReviewId(null);
        setEditSoSao(5);
        setEditBinhLuan('');
    };

    // Lưu cập nhật bình luận (Gọi API PUT hoặc POST tùy theo backend của bạn, giả định endpoint update là /reviews/update hoặc /reviews/edit)
    const handleUpdateReview = async (maDanhGia) => {
        if (!editBinhLuan.trim()) return;
        try {
            // Thay đổi đường dẫn API update tùy thuộc vào cấu trúc backend của bạn (ví dụ: /api/reviews/update/{id} hoặc /api/reviews/edit)
            const updatePayload = {
                maDanhGia: maDanhGia,
                maTaiKhoan: maTaiKhoan,
                maSanPham: parseInt(productId),
                soSao: parseInt(editSoSao),
                binhLuan: editBinhLuan
            };
            
            // Nếu API update của bạn dùng put hoặc post, hãy điều chỉnh cho khớp:
            await axios.put(`http://localhost:8080/api/reviews/update/${maDanhGia}`, updatePayload)
                .catch(() => axios.post(`http://localhost:8080/api/reviews/update`, updatePayload)); // Fallback nếu backend dùng POST

            setEditingReviewId(null);
            fetchReviews();
        } catch (err) {
            alert("Cập nhật thất bại: " + (err.response?.data || err.message));
        }
    };

    // Xóa đánh giá
    const handleDeleteReview = async (maDanhGia) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa đánh giá này không?")) {
            try {
                await axios.delete(`http://localhost:8080/api/reviews/delete/${maDanhGia}`);
                fetchReviews();
            } catch (err) {
                alert("Xóa thất bại: " + (err.response?.data || err.message));
            }
        }
    };

    const handleSelectAttribute = (attrName, value) => {
        const newAttributes = { ...selectedAttributes, [attrName]: value };
        setSelectedAttributes(newAttributes);

        const matchedVariant = variants.find(v => {
            if (!Array.isArray(v.attributes)) return false;
            return Object.keys(newAttributes).every(key => {
                const foundAttr = v.attributes.find(a => a.tenThuocTinh === key);
                return foundAttr && foundAttr.giaTri === newAttributes[key];
            });
        });

        if (matchedVariant) {
            setSelectedVariant(matchedVariant);
        }
    };

    const handleAddToCart = async () => {
        if (!selectedVariant) {
            alert("Vui lòng chọn đầy đủ phân loại biến thể!");
            return;
        }
        try {
            await addToCartApi(maTaiKhoan, selectedVariant.maBienThe, quantity);
            alert("Thêm vào giỏ hàng thành công!");
            navigate('/cart');
        } catch (error) {
            alert("Lỗi khi thêm vào giỏ hàng: " + (error.response?.data || error.message));
        }
    };

    if (loading) return <div className="text-center py-20 text-slate-500 font-medium">Đang tải thông tin sản phẩm...</div>;
    if (!product) return <div className="text-center py-20 text-slate-500 font-medium">Không tìm thấy sản phẩm.</div>;

    const currentPrice = selectedVariant?.giaBan || product?.giaBan || 0;
    const currentImage = selectedVariant?.hinhAnh || product?.hinhAnhDaiDien;

    const attributeGroups = variants.reduce((acc, v) => {
        if (Array.isArray(v.attributes)) {
            v.attributes.forEach(attr => {
                if (!acc[attr.tenThuocTinh]) {
                    acc[attr.tenThuocTinh] = new Set();
                }
                acc[attr.tenThuocTinh].add(attr.giaTri);
            });
        }
        return acc;
    }, {});

    // Kiểm tra xem tài khoản hiện tại đã đánh giá sản phẩm này chưa
    const userAlreadyReviewed = reviews.some(r => r.maTaiKhoan === maTaiKhoan);

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            {/* Box Chi tiết sản phẩm */}
            <div className="bg-white rounded-3xl shadow-sm p-6 border border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div className="w-full h-80 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center">
                        {currentImage ? (
                            <img src={currentImage} alt={product.tenSanPham} className="w-full h-full object-cover" />
                        ) : (
                            <div className="flex flex-col items-center justify-center text-slate-400">
                                <span className="text-sm font-medium">Chưa có hình ảnh</span>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h1 className="text-2xl font-extrabold text-slate-900">{product.tenSanPham}</h1>
                            <p className="text-xs text-slate-500 mt-1">Mã sản phẩm: <span className="font-semibold text-slate-700">{product.maSanPham || id}</span></p>
                        </div>

                        <div className="text-3xl font-extrabold text-red-600 bg-red-50 p-4 rounded-2xl border border-red-100">
                            {Number(currentPrice).toLocaleString("vi-VN")} đ
                        </div>

                        {Object.entries(attributeGroups).map(([attrName, valuesSet]) => {
                            const values = Array.from(valuesSet);
                            return (
                                <div key={attrName}>
                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                                        {attrName}: <span className="text-red-600">{selectedAttributes[attrName]}</span>
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {values.map((val) => {
                                            const isSelected = selectedAttributes[attrName] === val;
                                            return (
                                                <button
                                                    key={val}
                                                    onClick={() => handleSelectAttribute(attrName, val)}
                                                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                                                        isSelected 
                                                            ? 'border-red-600 bg-red-50 text-red-600 shadow-sm' 
                                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {val}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}

                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Số lượng:</label>
                            <div className="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 bg-white hover:bg-slate-200 font-bold">-</button>
                                <span className="px-6 py-2 font-bold text-slate-800 text-sm">{quantity}</span>
                                <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-2 bg-white hover:bg-slate-200 font-bold">+</button>
                            </div>
                        </div>

                        <div className="pt-2">
                            <button 
                                onClick={handleAddToCart}
                                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl shadow-lg shadow-red-600/20 transition-all text-center block"
                            >
                                THÊM VÀO GIỎ HÀNG
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Box Đánh giá & Bình luận */}
            <div className="bg-white rounded-3xl shadow-sm p-6 border border-slate-100">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Đánh giá sản phẩm</h3>

                {/* Form gửi đánh giá (chỉ hiện nếu người dùng chưa đánh giá hoặc đang không ở chế độ sửa) */}
                {!userAlreadyReviewed ? (
                    <form onSubmit={handleSubmitReview} className="mb-8 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Viết đánh giá của bạn</h4>
                        {reviewError && <div className="mb-3 text-sm text-red-600 bg-red-100 p-2 rounded-xl">{reviewError}</div>}
                        
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-sm font-semibold text-slate-600">Chọn số sao:</span>
                            <select 
                                value={soSao} 
                                onChange={(e) => setSoSao(e.target.value)}
                                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-500 font-medium text-amber-500"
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
                            className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-sm mb-3 bg-white"
                        ></textarea>

                        <button
                            type="submit"
                            disabled={reviewLoading}
                            className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition shadow text-sm disabled:opacity-50"
                        >
                            {reviewLoading ? 'Đang gửi...' : 'Gửi đánh giá'}
                        </button>
                    </form>
                ) : (
                    <div className="mb-6 p-3 bg-blue-50 border border-blue-100 rounded-2xl text-xs text-blue-700 font-medium">
                        ℹ️ Bạn đã đánh giá sản phẩm này rồi. Bạn có thể chỉnh sửa hoặc xóa đánh giá của mình bên dưới.
                    </div>
                )}

                {/* Danh sách hiển thị đánh giá */}
                <div className="space-y-4">
                    {reviews.length > 0 ? (
                        reviews.map((item) => {
                            const reviewId = item.maDanhGia || item.id;
                            const isEditing = editingReviewId === reviewId;
                            const isOwner = item.maTaiKhoan === maTaiKhoan; // Kiểm tra xem có phải bình luận của tài khoản hiện tại không

                            return (
                                <div key={reviewId} className="p-4 border border-slate-200 rounded-2xl bg-white shadow-sm">
                                    {!isEditing ? (
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-slate-800 text-sm">{item.tenTaiKhoan}</span>
                                                    <span className="text-amber-500 text-xs">
                                                        {'⭐'.repeat(item.soSao)}
                                                    </span>
                                                </div>
                                                <p className="text-slate-600 text-sm">{item.binhLuan}</p>
                                            </div>
                                            
                                            {/* Nút Sửa & Xóa (chỉ hiện hoặc ưu tiên cho tài khoản của chính họ) */}
                                            {isOwner && (
                                                <div className="flex items-center gap-1.5">
                                                    <button 
                                                        onClick={() => handleStartEdit(item)}
                                                        className="text-slate-500 hover:text-blue-600 text-xs font-semibold px-2.5 py-1 transition bg-slate-50 hover:bg-blue-50 rounded-lg border border-slate-100"
                                                        title="Sửa đánh giá"
                                                    >
                                                        ✏️ Sửa
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteReview(reviewId)}
                                                        className="text-slate-400 hover:text-red-600 text-xs font-semibold px-2.5 py-1 transition bg-slate-50 hover:bg-red-50 rounded-lg border border-slate-100"
                                                        title="Xóa đánh giá"
                                                    >
                                                        🗑️ Xóa
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        /* Giao diện khi đang sửa bình luận */
                                        <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-slate-700 uppercase">Chỉnh sửa đánh giá của bạn</span>
                                                <select 
                                                    value={editSoSao} 
                                                    onChange={(e) => setEditSoSao(e.target.value)}
                                                    className="border border-slate-200 rounded-lg px-2 py-1 text-xs bg-white font-medium text-amber-500"
                                                >
                                                    <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                                                    <option value="4">⭐⭐⭐⭐ (4/5)</option>
                                                    <option value="3">⭐⭐⭐ (3/5)</option>
                                                    <option value="2">⭐⭐ (2/5)</option>
                                                    <option value="1">⭐ (1/5)</option>
                                                </select>
                                            </div>

                                            <textarea
                                                rows="2"
                                                value={editBinhLuan}
                                                onChange={(e) => setEditBinhLuan(e.target.value)}
                                                className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm bg-white"
                                            ></textarea>

                                            <div className="flex items-center gap-2 justify-end">
                                                <button
                                                    onClick={handleCancelEdit}
                                                    className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs hover:bg-slate-300 transition"
                                                >
                                                    Hủy
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateReview(reviewId)}
                                                    className="px-3 py-1.5 bg-red-600 text-white rounded-lg font-semibold text-xs hover:bg-red-700 transition"
                                                >
                                                    Lưu thay đổi
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-slate-400 text-center py-6 text-sm italic">Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên đánh giá!</p>
                    )}
                </div>
            </div>
        </div>
    );
}