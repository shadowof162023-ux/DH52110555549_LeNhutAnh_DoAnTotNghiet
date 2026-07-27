import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const axiosClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 1. Lấy giỏ hàng theo mã tài khoản
export const getCartByUserId = async (maTaiKhoan) => {
    try {
        const response = await axiosClient.get(`/cart/user/${maTaiKhoan}`);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi lấy giỏ hàng:", error);
        throw error;
    }
};

// 2. Thêm vào giỏ hàng (Đổi tên thành addToCartApi để khớp với ProductDetail.jsx)
export const addToCartApi = async (maTaiKhoan, maBienThe, soLuongMua) => {
    try {
        const response = await axiosClient.post('/cart/add', {
            maTaiKhoan,
            maBienThe,
            soLuongMua
        });
        return response.data;
    } catch (error) {
        console.error("Lỗi khi thêm vào giỏ hàng:", error);
        throw error;
    }
};

// 3. Cập nhật số lượng
export const updateCartItemQuantity = async (maChiTietGioHang, soLuongMua) => {
    try {
        const response = await axiosClient.put(`/cart/item/${maChiTietGioHang}`, {
            soLuongMua: soLuongMua
        });
        return response.data;
    } catch (error) {
        console.error("Lỗi khi cập nhật số lượng:", error);
        throw error;
    }
};

// 4. Xóa sản phẩm khỏi giỏ
export const removeCartItem = async (maChiTietGioHang) => {
    try {
        const response = await axiosClient.delete(`/cart/item/${maChiTietGioHang}`);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi xóa sản phẩm:", error);
        throw error;
    }
};