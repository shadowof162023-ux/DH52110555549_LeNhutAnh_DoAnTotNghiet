import React, { useState } from 'react';
import { promotionService } from '../../services/promotionService';

export default function AddPromotion({ isOpen, onClose, onRefresh }) {
    const [formData, setFormData] = useState({
        tenChuongTrinh: '',
        maGiamGia: '',
        phanTramGiam: '',
        ngayKetThuc: ''
    });
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Chuyển phanTramGiam thành kiểu số thực (float) nếu cần
            const payload = {
                ...formData,
                phanTramGiam: parseFloat(formData.phanTramGiam)
            };
            await promotionService.createPromotion(payload);
            onRefresh();
            onClose();
        } catch (err) {
            setError(err.response?.data || 'Có lỗi xảy ra khi thêm khuyến mãi');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-xl">
                <h2 className="mb-4 text-xl font-bold text-gray-800">Thêm Khuyến Mãi Mới</h2>
                {error && <div className="p-2 mb-4 text-sm text-red-600 bg-red-100 rounded">{error}</div>}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tên Chương Trình</label>
                        <input 
                            type="text" 
                            required
                            placeholder="VD: Khuyến mãi chào hè 2026"
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                            value={formData.tenChuongTrinh}
                            onChange={(e) => setFormData({...formData, tenChuongTrinh: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mã Giảm Giá</label>
                        <input 
                            type="text" 
                            required
                            placeholder="VD: HE2026"
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                            value={formData.maGiamGia}
                            onChange={(e) => setFormData({...formData, maGiamGia: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phần Trăm Giảm (VD: 0.15 tương ứng 15%)</label>
                        <input 
                            type="number" 
                            step="0.01"
                            min="0"
                            max="1"
                            required
                            placeholder="0.15"
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                            value={formData.phanTramGiam}
                            onChange={(e) => setFormData({...formData, phanTramGiam: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày Kết Thúc</label>
                        <input 
                            type="date" 
                            required
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                            value={formData.ngayKetThuc}
                            onChange={(e) => setFormData({...formData, ngayKetThuc: e.target.value})}
                        />
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                        >
                            Hủy
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
                        >
                            Lưu
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}