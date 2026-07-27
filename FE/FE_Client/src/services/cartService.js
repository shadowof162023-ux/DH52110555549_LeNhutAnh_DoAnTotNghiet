import axios from 'axios';

const API_URL = 'http://localhost:8080/api/cart';

// 1. Lấy danh sách giỏ hàng
export const getCartByUserId = async (maTaiKhoan) => {
    const response = await axios.get(`${API_URL}/user/${maTaiKhoan}`);
    return response.data;
};

// 2. Thêm vào giỏ hàng
export const addToCartApi = async (maTaiKhoan, maBienThe, soLuongMua) => {
    const response = await axios.post(`${API_URL}/add`, {
        maTaiKhoan,
        maBienThe,
        soLuongMua
    });
    return response.data;
};

// 3. Cập nhật số lượng item
export const updateCartItemQuantity = async (maChiTietGioHang, soLuongMua) => {
    const response = await axios.put(`${API_URL}/item/${maChiTietGioHang}`, {
        soLuongMua
    });
    return response.data;
};

// 4. Xóa một item
export const removeCartItem = async (maChiTietGioHang) => {
    const response = await axios.delete(`${API_URL}/item/${maChiTietGioHang}`);
    return response.data;
};