import axios from "axios";

// Định nghĩa URL cơ sở cho Inventory API (đổi cổng nếu backend của bạn chạy khác 8080)
const API_URL = "http://localhost:8080/api/inventory";

// 1. Lấy tất cả thông tin tồn kho
export const getAllInventory = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách tồn kho:", error);
    throw error;
  }
}

// 2. Lấy thông tin tồn kho theo ID của biến thể sản phẩm (hoặc ID kho)
export const getInventoryById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Lỗi khi lấy thông tin tồn kho ID ${id}:`, error);
    throw error;
  }
}

// 3. Thêm mới bản ghi tồn kho
export const createInventory = async (inventoryData) => {
  try {
    const response = await axios.post(API_URL, inventoryData);
    return response.data;
  } catch (error) {
    console.error("Lỗi khi thêm tồn kho mới:", error);
    throw error;
  }
}

// 4. Cập nhật hoặc khởi tạo số lượng tồn kho theo mã biến thể
export const updateInventory = async (maBienThe, inventoryData) => {
  try {
    // Gửi đúng endpoint /api/inventory/update-stock khớp với Backend Java
    const response = await axios.put(`${API_URL}/update-stock`, {
      maBienThe: Number(maBienThe),
      soLuongTon: inventoryData.soLuongTon,
      viTriTrongKho: inventoryData.viTriTrongKho
    });
    return response.data;
  } catch (error) {
    console.error(`Lỗi khi cập nhật tồn kho biến thể ${maBienThe}:`, error);
    throw error;
  }
}

// 5. Xóa bản ghi tồn kho
export const deleteInventory = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Lỗi khi xóa tồn kho ID ${id}:`, error);
    throw error;
  }
}
// 6. Lấy tất cả danh sách biến thể sản phẩm (phục vụ hiển thị trang kho)
export const getAllProductVariants = async () => {
  try {
    const response = await axios.get("http://localhost:8080/api/product-variants");
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách biến thể sản phẩm:", error);
    throw error;
  }
};