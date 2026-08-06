import axiosClient from './axiosClient';

const reviewApi = {
    // Lấy danh sách đánh giá theo mã sản phẩm
    getReviewsByProduct: (maSanPham) => {
        return axiosClient.get(`/reviews/product/${maSanPham}`);
    },

    // Thêm đánh giá mới
    addReview: (reviewData) => {
        return axiosClient.post('/reviews/add', reviewData);
    },

    // Sửa đánh giá
    updateReview: (maDanhGia, data) => {
        return axiosClient.put(`/reviews/update/${maDanhGia}`, data);
    },

    // Xóa đánh giá
    deleteReview: (maDanhGia) => {
        return axiosClient.delete(`/reviews/delete/${maDanhGia}`);
    }
};

export default reviewApi;