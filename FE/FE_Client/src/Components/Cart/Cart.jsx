import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import useNavigate để chuyển trang
import { getCartByUserId, updateCartItemQuantity, removeCartItem } from '../../services/cartApi';
import axios from 'axios';

export default function CartPage() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate(); // 2. Khởi tạo hook điều hướng
    
    const maTaiKhoan = 1;

    const fetchCart = async () => {
        try {
            setLoading(true);
            const res = await getCartByUserId(maTaiKhoan);
            const rawData = res?.data !== undefined ? res.data : res;
            const items = Array.isArray(rawData) ? rawData : [];

            const detailedItems = await Promise.all(
                items.map(async (item) => {
                    try {
                        const variantRes = await axios.get(`http://localhost:8080/api/product-variants/${item.maBienThe}`);
                        const variantData = variantRes.data?.data || variantRes.data;
                        return {
                            ...item,
                            productVariant: variantData || {}
                        };
                    } catch (err) {
                        return {
                            ...item,
                            productVariant: {
                                tenSanPham: `Sản phẩm biến thể #${item.maBienThe}`,
                                giaBan: 100000, 
                                hinhAnh: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                            }
                        };
                    }
                })
            );

            setCartItems(detailedItems);
        } catch (error) {
            console.error("Lỗi khi tải giỏ hàng:", error);
            setCartItems([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const handleUpdateQuantity = async (maChiTietGioHang, quantityMoi) => {
        if (quantityMoi <= 0) return;
        try {
            await updateCartItemQuantity(maChiTietGioHang, quantityMoi);
            fetchCart();
        } catch (error) {
            alert("Lỗi cập nhật: " + (error.response?.data || error.message));
        }
    };

    const handleRemove = async (maChiTietGioHang) => {
        if (window.confirm("Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?")) {
            try {
                await removeCartItem(maChiTietGioHang);
                fetchCart();
            } catch (error) {
                alert("Lỗi xóa sản phẩm: " + (error.response?.data || error.message));
            }
        }
    };

    const calculateTotal = () => {
        return cartItems.reduce((total, item) => {
            const price = item.productVariant?.giaBan || item.productVariant?.price || 0;
            return total + (price * item.soLuongMua);
        }, 0);
    };

    // 3. Hàm xử lý chuyển sang trang Checkout
    const handleProceedToCheckout = () => {
        if (cartItems.length === 0) {
            alert("Giỏ hàng đang trống!");
            return;
        }

        // Chuẩn hóa dữ liệu để Checkout.jsx đọc được từ localStorage
        const formattedItemsForCheckout = cartItems.map(item => {
            const variant = item.productVariant || {};
            return {
                maBienThe: item.maBienThe,
                soLuong: item.soLuongMua,
                giaBan: variant.giaBan || variant.price || 0,
                tenSanPham: variant.tenSanPham || `Sản phẩm biến thể #${item.maBienThe}`
            };
        });

        localStorage.setItem('cartItems', JSON.stringify(formattedItemsForCheckout));
        navigate('/checkout'); // Chuyển hướng sang trang thanh toán
    };

    if (loading) return <div className="text-center py-20 text-slate-500 font-medium">Đang tải giỏ hàng...</div>;

    return (
        <div className="max-w-4xl mx-auto p-6 bg-slate-50 min-h-screen rounded-3xl mt-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6 px-2">Giỏ hàng của bạn</h2>
            
            {cartItems.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm text-slate-500">
                    Giỏ hàng của bạn đang trống.
                </div>
            ) : (
                <div className="space-y-4">
                    {cartItems.map((item) => {
                        const variant = item.productVariant || {};
                        const productName = variant.tenSanPham || `Sản phẩm biến thể #${item.maBienThe}`;
                        const price = variant.giaBan || variant.price || 0;
                        const subTotal = price * item.soLuongMua;
                        const imageUrl = variant.hinhAnh || variant.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200";

                        return (
                            <div 
                                key={item.maChiTietGioHang} 
                                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 transition-all hover:shadow-md"
                            >
                                <div className="flex items-center gap-4 w-full md:w-auto">
                                    <img 
                                        src={imageUrl} 
                                        alt={productName} 
                                        className="w-20 h-20 object-cover rounded-xl border border-slate-200 shrink-0 bg-slate-100"
                                    />
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-base line-clamp-1">{productName}</h3>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Phân loại: Biến thể ID: {item.maBienThe}
                                        </p>
                                        <div className="text-red-600 font-bold text-sm mt-1">
                                            {price > 0 ? Number(price).toLocaleString("vi-VN") + " đ" : "Liên hệ"}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between w-full md:w-auto gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                                        <button 
                                            onClick={() => handleUpdateQuantity(item.maChiTietGioHang, item.soLuongMua - 1)}
                                            className="px-3.5 py-1.5 bg-white hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                                        >-</button>
                                        <span className="px-4 py-1.5 font-bold text-slate-800 text-sm">{item.soLuongMua}</span>
                                        <button 
                                            onClick={() => handleUpdateQuantity(item.maChiTietGioHang, item.soLuongMua + 1)}
                                            className="px-3.5 py-1.5 bg-white hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                                        >+</button>
                                    </div>

                                    <div className="text-right min-w-[100px]">
                                        <div className="text-xs text-slate-400">Thành tiền</div>
                                        <div className="font-extrabold text-red-600 text-base">
                                            {Number(subTotal).toLocaleString("vi-VN")} đ
                                        </div>
                                    </div>

                                    <button 
                                        onClick={() => handleRemove(item.maChiTietGioHang)}
                                        className="text-slate-400 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-all"
                                        title="Xóa sản phẩm"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    {/* Khung tổng tiền & Nút Tiến hành thanh toán */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 mt-6">
                        <div>
                            <div className="text-xs text-slate-400">Tổng cộng thanh toán:</div>
                            <div className="text-2xl font-extrabold text-red-600">
                                {Number(calculateTotal()).toLocaleString("vi-VN")} đ
                            </div>
                        </div>

                        <button 
                            onClick={handleProceedToCheckout}
                            className="w-full md:w-auto px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-600/20 transition-all text-center"
                        >
                            TIẾN HÀNH THANH TOÁN
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}