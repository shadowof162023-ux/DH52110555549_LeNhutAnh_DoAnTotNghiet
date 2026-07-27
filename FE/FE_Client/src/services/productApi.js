import axiosClient from './axiosClient';

const productApi = {
  // Lấy danh sách sản phẩm cho trang chủ/client
  getAllProducts: (params) => {
    const url = '/products';
    return axiosClient.get(url, { params });
  },

  // Lấy chi tiết sản phẩm theo ID
  getProductById: (id) => {
    const url = `/products/${id}`;
    return axiosClient.get(url);
  },
};

export default productApi;