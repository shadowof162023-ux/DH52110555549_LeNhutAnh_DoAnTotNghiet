import axiosClient from './axiosClient';

const productVariantApi = {
  // Lấy tất cả biến thể
  getAllVariants: () => {
    return axiosClient.get('/product-variants');
  },

  // Lấy chi tiết 1 biến thể theo ID
  getVariantById: (id) => {
    return axiosClient.get(`/product-variants/${id}`);
  },

  // Lấy tất cả biến thể của một sản phẩm gốc (dùng cho trang chi tiết)
  getVariantsByProductId: (productId) => {
    return axiosClient.get(`/product-variants/product/${productId}`);
  },
};

export default productVariantApi;