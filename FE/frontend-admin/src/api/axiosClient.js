import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:8080/api', // Trỏ thẳng về Backend Spring Boot
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động giải nén dữ liệu trả về từ API
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data || 'Đã xảy ra lỗi kết nối hệ thống!';
    return Promise.reject(new Error(message));
  }
);

export default axiosClient;