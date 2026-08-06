import axios from 'axios';

const API_URL = 'http://localhost:8080/api/orders';

export const getAllOrders = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

// Thêm hàm lấy chi tiết 1 đơn hàng theo mã đơn hàng
export const getOrderById = async (maDonHang) => {
    const response = await axios.get(`${API_URL}/${maDonHang}`);
    return response.data;
};

export const updateOrderStatus = async (maDonHang, trangThaiDonHang) => {
    const response = await axios.put(`${API_URL}/${maDonHang}/status`, { trangThaiDonHang });
    return response.data;
};

export const getOrderHistory = async (maTaiKhoan) => {
    const response = await axios.get(`${API_URL}/user/${maTaiKhoan}`);
    return response.data;
};