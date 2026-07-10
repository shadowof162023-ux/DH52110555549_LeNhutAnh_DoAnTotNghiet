import React, { useEffect, useState } from "react";
import categoryApi from "../api/categoryApi";

function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [tenDanhMuc, setTenDanhMuc] = useState("");
  const [moTaDanhMuc, setMoTaDanhMuc] = useState("");
  const [editingId, setEditingId] = useState(null);

  const loadCategories = async () => {
    try {
      const data = await categoryApi.getAll();
      setCategories(data);
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tenDanhMuc.trim()) return alert("Vui lòng nhập tên danh mục!");

    const bodyData = { tenDanhMuc, moTaDanhMuc };

    try {
      if (editingId) {
        await categoryApi.update(editingId, bodyData);
      } else {
        await categoryApi.create(bodyData);
      }
      setTenDanhMuc("");
      setMoTaDanhMuc("");
      setEditingId(null);
      loadCategories();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const handleEdit = (cate) => {
    setEditingId(cate.maDanhMuc);
    setTenDanhMuc(cate.tenDanhMuc);
    setMoTaDanhMuc(cate.moTaDanhMuc || "");
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) {
      try {
        await categoryApi.delete(id);
        loadCategories();
      } catch (err) {
        alert("Không thể xóa danh mục đang có sản phẩm!");
      }
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Tiêu đề trang giống Flowbite */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          ⚙️ Quản Lý Danh Mục
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Quản lý các danh mục sản phẩm chính của hệ thống cửa hàng.
        </p>
      </div>

      {/* Khu vực Form Nhập Liệu */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {editingId ? "📝 Chỉnh sửa danh mục" : "➕ Thêm danh mục mới"}
        </h3>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col md:flex-row gap-4 items-end"
        >
          <div className="w-full md:w-1/4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên danh mục
            </label>
            <input
              type="text"
              placeholder="Ví dụ: iPhone, Samsung..."
              value={tenDanhMuc}
              onChange={(e) => setTenDanhMuc(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block"
            />
          </div>
          <div className="w-full md:w-2/4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả chi tiết
            </label>
            <input
              type="text"
              placeholder="Nhập mô tả ngắn cho danh mục..."
              value={moTaDanhMuc}
              onChange={(e) => setMoTaDanhMuc(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button
              type="submit"
              className={`w-full md:w-auto text-white px-5 py-2.5 rounded-lg text-sm font-medium focus:ring-4 ${
                editingId
                  ? "bg-amber-500 hover:bg-amber-600 focus:ring-amber-300"
                  : "bg-blue-700 hover:bg-blue-800 focus:ring-blue-300"
              }`}
            >
              {editingId ? "Cập nhật" : "Lưu lại"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTenDanhMuc("");
                  setMoTaDanhMuc("");
                }}
                className="text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 rounded-lg text-sm font-medium px-5 py-2.5"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Bảng Danh Sách Danh Mục chuẩn Flowbite Data Table */}
      <div className="overflow-x-auto relative shadow-sm sm:rounded-lg border border-gray-200">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b border-gray-200">
            <tr>
              <th scope="col" className="py-3 px-6 w-24">
                Mã ID
              </th>
              <th scope="col" className="py-3 px-6">
                Tên Danh Mục
              </th>
              <th scope="col" className="py-3 px-6">
                Mô Tả
              </th>
              <th scope="col" className="py-3 px-6 text-center w-40">
                Hành Động
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {categories.map((cate) => (
              <tr key={cate.maDanhMuc} className="hover:bg-gray-50">
                <td className="py-4 px-6 font-semibold text-gray-900">
                  #{cate.maDanhMuc}
                </td>
                <td className="py-4 px-6 font-medium text-blue-600">
                  {cate.tenDanhMuc}
                </td>
                <td className="py-4 px-6 text-gray-600">
                  {cate.moTaDanhMuc || "---"}
                </td>
                <td className="py-4 px-6 text-center space-x-2">
                  <button
                    onClick={() => handleEdit(cate)}
                    className="font-medium text-blue-600 hover:underline hover:text-blue-700"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(cate.maDanhMuc)}
                    className="font-medium text-red-600 hover:underline hover:text-red-700"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-8 text-gray-400 bg-white"
                >
                  Chưa có danh mục nào tồn tại. Vui lòng thêm dữ liệu phía trên!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CategoryManager;
