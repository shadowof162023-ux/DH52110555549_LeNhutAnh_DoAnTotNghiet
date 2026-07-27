import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { addCategory } from '../../services/categoryService';

export default function AddCategory() {
    const [formData, setFormData] = useState({ 
        tenDanhMuc: '', 
        moTaDanhMuc: '' 
    });
    const [file, setFile] = useState(null); // State lưu file ảnh từ máy tính
    const [previewUrl, setPreviewUrl] = useState(null); // State xem trước ảnh
    const navigate = useNavigate();

    // Xử lý khi người dùng chọn file ảnh từ máy tính
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile)); // Tạo link tạm để xem trước ảnh
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.tenDanhMuc || !formData.moTaDanhMuc) {
            alert("Vui lòng nhập đầy đủ Tên danh mục và Mô tả!");
            return;
        }

        // Dùng FormData để gói dữ liệu text và file gửi lên Backend
        const data = new FormData();
        data.append('tenDanhMuc', formData.tenDanhMuc);
        data.append('moTaDanhMuc', formData.moTaDanhMuc);
        if (file) {
            data.append('file', file); // 'file' này phải khớp với @RequestParam("file") bên Spring Boot
        }

        try {
            await addCategory(data);
            navigate('/category');
        } catch (error) {
            console.error("Lỗi:", error);
            alert("Có lỗi xảy ra khi thêm dữ liệu.");
        }
    };

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Thêm danh mục mới</h1>
                <Link to="/category" className="text-slate-500 hover:text-slate-800 transition">← Quay lại</Link>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tên danh mục</label>
                    <input 
                        required 
                        className="w-full border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                        placeholder="Nhập tên danh mục..." 
                        value={formData.tenDanhMuc}
                        onChange={(e) => setFormData({...formData, tenDanhMuc: e.target.value})} 
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả</label>
                    <textarea 
                        required 
                        rows="3"
                        className="w-full border border-slate-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                        placeholder="Nhập mô tả danh mục..." 
                        value={formData.moTaDanhMuc}
                        onChange={(e) => setFormData({...formData, moTaDanhMuc: e.target.value})} 
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Chọn ảnh từ máy tính</label>
                    <input 
                        type="file" 
                        accept="image/*" // Chỉ cho phép chọn các file định dạng ảnh
                        onChange={handleFileChange}
                        className="w-full border border-slate-300 p-2 rounded-lg text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
                    />
                    
                    {/* Khung xem trước ảnh vừa chọn */}
                    {previewUrl && (
                        <div className="mt-4">
                            <span className="block text-xs text-slate-400 mb-1">Ảnh xem trước:</span>
                            <img src={previewUrl} alt="Preview" className="w-24 h-24 object-cover rounded-lg border border-slate-200 shadow-sm" />
                        </div>
                    )}
                </div>

                <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg w-full hover:bg-indigo-700 transition">
                    Lưu danh mục
                </button>
            </form>
        </div>
    );
}