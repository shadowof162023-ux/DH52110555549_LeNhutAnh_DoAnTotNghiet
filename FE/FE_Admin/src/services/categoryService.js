import axios from 'axios';

const API_URL = "http://localhost:8080/api/categories";

// Cấu hình headers chuyên dụng để gửi file và dữ liệu FormData
const multipartConfig = {
    headers: {
        'Content-Type': 'multipart/form-data',
    }
};

export const getCategories = () => axios.get(API_URL);

export const getCategoryById = (id) => axios.get(`${API_URL}/${id}`);

// Thêm cấu hình multipartConfig vào hàm POST và PUT
export const addCategory = (data) => axios.post(API_URL, data, multipartConfig);

export const updateCategory = (id, data) => axios.put(`${API_URL}/${id}`, data, multipartConfig);

export const deleteCategory = (id) => axios.delete(`${API_URL}/${id}`);