import axiosClient from './axiosClient';

const categoryApi = {
  // 1. GET: Lấy danh sách tất cả danh mục
  getAll: () => axiosClient.get('/categories'),

  // 2. POST: Thêm mới danh mục
  create: (data) => axiosClient.post('/categories', data),

  // 3. PUT: Cập nhật sửa thông tin danh mục
  update: (id, data) => axiosClient.put(`/categories/${id}`, data),

  // 4. DELETE: Xóa danh mục
  delete: (id) => axiosClient.delete(`/categories/${id}`)
};

export default categoryApi;
