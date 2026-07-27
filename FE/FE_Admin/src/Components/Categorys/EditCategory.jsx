import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCategoryById, updateCategory } from "../../services/categoryService";

export default function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [category, setCategory] = useState({
    tenDanhMuc: "",
    moTaDanhMuc: "",
    hinhAnh: "", // Lưu tên file hiện tại từ DB trả về
  });
  
  const [file, setFile] = useState(null); // File mới nếu người dùng muốn đổi ảnh
  const [previewUrl, setPreviewUrl] = useState(null); // Link xem trước ảnh mới

  useEffect(() => {
    fetchCategory();
  }, [id]);

  const fetchCategory = async () => {
    try {
      const res = await getCategoryById(id);
      setCategory(res.data);
    } catch (error) {
      console.error("Lỗi khi tải thông tin danh mục:", error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Dùng FormData để gửi dữ liệu cập nhật kèm file mới (nếu có)
    const data = new FormData();
    data.append("tenDanhMuc", category.tenDanhMuc);
    data.append("moTaDanhMuc", category.moTaDanhMuc);
    if (file) {
      data.append("file", file);
    }

    try {
      await updateCategory(id, data);
      alert("Cập nhật danh mục thành công!");
      navigate("/category");
    } catch (error) {
      console.error("Lỗi khi cập nhật:", error);
      alert("Cập nhật thất bại!");
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <h1 className="text-2xl font-bold text-slate-800">Chỉnh sửa Danh mục</h1>
          <button
            type="button"
            onClick={() => navigate("/category")}
            className="text-sm bg-slate-100 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-200 transition font-medium"
          >
            ← Trở lại
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Tên danh mục <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={category.tenDanhMuc || ""}
              onChange={(e) =>
                setCategory({ ...category, tenDanhMuc: e.target.value })
              }
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-slate-800"
              placeholder="Nhập tên danh mục..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Ảnh danh mục
            </label>
            <div className="flex items-center gap-4 mb-2">
              {/* Hiển thị ảnh cũ từ server hoặc ảnh mới chọn */}
              {previewUrl ? (
                <div>
                  <span className="block text-xs text-slate-400 mb-1">Ảnh mới chọn:</span>
                  <img src={previewUrl} alt="New Preview" className="w-16 h-16 object-cover rounded-xl border shadow-sm" />
                </div>
              ) : category.hinhAnh ? (
                <div>
                  <span className="block text-xs text-slate-400 mb-1">Ảnh hiện tại:</span>
                  <img 
                    src={category.hinhAnh} // Hoặc thay bằng đường dẫn API lấy file của Backend nếu bạn lưu tên file
                    alt="Current" 
                    className="w-16 h-16 object-cover rounded-xl border shadow-sm" 
                    onError={(e) => { e.target.src = "https://via.placeholder.com/150?text=No+Image"; }}
                  />
                </div>
              ) : null}
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full border border-slate-200 p-2 rounded-xl text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Mô tả danh mục
            </label>
            <textarea
              rows="3"
              value={category.moTaDanhMuc || ""}
              onChange={(e) =>
                setCategory({ ...category, moTaDanhMuc: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition text-slate-800"
              placeholder="Nhập mô tả..."
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate("/category")}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition font-medium"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}