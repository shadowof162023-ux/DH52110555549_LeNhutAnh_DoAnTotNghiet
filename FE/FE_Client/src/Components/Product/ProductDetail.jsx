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

    const maTaiKhoan = 1; // ID tài khoản đang đăng nhập

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                setLoading(true);
                const productId = id || 5; 
                
                // 1. Lấy thông tin sản phẩm
                const productRes = await axios.get(`http://localhost:8080/api/products/${productId}`);
                const productData = productRes.data?.data || productRes.data;
                setProduct(productData);

                // 2. Lấy danh sách biến thể
                const variantsRes = await axios.get(`http://localhost:8080/api/product-variants/product/${productId}`);
                const variantsData = variantsRes.data?.data || variantsRes.data;
                const listVariants = Array.isArray(variantsData) ? variantsData : [];
                setVariants(listVariants);

                // Mặc định chọn biến thể đầu tiên
                if (listVariants.length > 0) {
                    const firstVariant = listVariants[0];
                    setSelectedVariant(firstVariant);
                    
                    // Chuyển mảng attributes thành object dạng { "Màu sắc": "Đen", "Dung lượng": "256GB" }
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
    }, [id]);

    // Xử lý khi người dùng chọn một giá trị thuộc tính (ví dụ: click vào nút "Đen" hoặc "256GB")
    const handleSelectAttribute = (attrName, value) => {
        const newAttributes = { ...selectedAttributes, [attrName]: value };
        setSelectedAttributes(newAttributes);

        // Tìm biến thể khớp hoàn toàn với tổ hợp thuộc tính mới chọn
        const matchedVariant = variants.find(v => {
            if (!Array.isArray(v.attributes)) return false;
            // Kiểm tra xem tất cả các thuộc tính đang chọn có khớp với biến thể này không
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

    // Gom nhóm tất cả các giá trị thuộc tính từ danh sách variants để render nút bấm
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

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-3xl shadow-sm mt-8 border border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                
                {/* Khu vực hiển thị hình ảnh an toàn */}
                <div className="w-full h-80 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center">
                    {currentImage ? (
                        <img src={currentImage} alt={product.tenSanPham} className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400">
                            <span className="text-sm font-medium">Chưa có hình ảnh</span>
                        </div>
                    )}
                </div>

                {/* Khu vực thông tin & tùy chọn */}
                <div className="space-y-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900">{product.tenSanPham}</h1>
                        <p className="text-xs text-slate-500 mt-1">Mã sản phẩm: <span className="font-semibold text-slate-700">{product.maSanPham || id}</span></p>
                    </div>

                    <div className="text-3xl font-extrabold text-red-600 bg-red-50 p-4 rounded-2xl border border-red-100">
                        {Number(currentPrice).toLocaleString("vi-VN")} đ
                    </div>

                    {/* Render các nhóm thuộc tính (Màu sắc, Dung lượng,...) */}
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

                    {/* Chọn số lượng */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Số lượng:</label>
                        <div className="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 bg-white hover:bg-slate-200 font-bold">-</button>
                            <span className="px-6 py-2 font-bold text-slate-800 text-sm">{quantity}</span>
                            <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-2 bg-white hover:bg-slate-200 font-bold">+</button>
                        </div>
                    </div>

                    {/* Nút hành động */}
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
    );
}