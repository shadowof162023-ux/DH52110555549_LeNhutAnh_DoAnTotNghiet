import axiosClient from './axiosClient';

const cartApi = {
  // Lấy giỏ hàng của user
  getCart: (userId) => {
    return axiosClient.get(`/cart/${userId}`);
  },
  
  // Thêm sản phẩm vào giỏ hàng
  addToCart: (data) => {
    return axiosClient.post('/cart', data);
  },

  // Xóa sản phẩm khỏi giỏ hàng
  removeFromCart: (cartItemId) => {
    return axiosClient.delete(`/cart/item/${cartItemId}`);
  }
};

export default cartApi;