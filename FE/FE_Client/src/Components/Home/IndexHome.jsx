import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import productApi from "../../services/productApi";

export default function IndexHome() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  // Đọc từ khóa tìm kiếm trên URL (ví dụ: ?keyword=iphone)
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await productApi.getAllProducts();
        const listData = Array.isArray(res) ? res : (res?.data || []);
        setProducts(listData);
      } catch (error) {
        console.error("Lỗi tải danh sách sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Lọc sản phẩm khớp với từ khóa tìm kiếm (theo tên hoặc thương hiệu)
  const filteredProducts = products.filter((p) => {
    const name = p.tenSanPham || "";
    const brand = p.thuongHieu || "";
    return (
      name.toLowerCase().includes(keyword.toLowerCase()) ||
      brand.toLowerCase().includes(keyword.toLowerCase())
    );
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-red-600 to-rose-500 rounded-3xl p-8 md:p-12 text-white shadow-xl shadow-red-600/10">
        <div className="relative z-10 max-w-xl space-y-3">
          <span className="px-3 py-1 rounded-full bg-white/25 text-xs font-bold tracking-wider uppercase backdrop-blur-md">
            Siêu Sale Công Nghệ
          </span>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Khám Phá Thiết Bị Điện Tử Hàng Đầu
          </h1>
          <p className="text-red-100 text-sm md:text-base font-medium">
            Sản phẩm chính hãng, cấu hình mạnh mẽ, bảo hành dài hạn với mức giá tốt nhất thị trường.
          </p>
        </div>
      </div>

      {/* Tiêu đề kết quả tìm kiếm */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {keyword ? `Kết quả tìm kiếm cho "${keyword}"` : "Danh Sách Sản Phẩm"}
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-0.5">
            Tìm thấy {filteredProducts.length} sản phẩm phù hợp
          </p>
        </div>
      </div>

      {/* Hiển thị danh sách sản phẩm */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 font-semibold text-base">Không tìm thấy sản phẩm nào phù hợp với từ khóa "{keyword}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((p) => {
            const productId = p.maSanPham || p.id;
            return (
              <div
                key={productId}
                onClick={() => navigate(`/product/${productId}`)}
                className="group bg-white rounded-3xl border border-slate-100 p-4 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="relative w-full h-48 rounded-2xl bg-slate-100 overflow-hidden mb-4 flex items-center justify-center border border-slate-50">
                    {p.hinhAnhDaiDien ? (
                      <img 
                        src={p.hinhAnhDaiDien} 
                        alt={p.tenSanPham} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-xs font-bold text-slate-400 uppercase">Không có ảnh</span>
                    )}
                    {p.thuongHieu && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-white/90 backdrop-blur-md text-[10px] font-black uppercase text-slate-800 shadow-sm">
                        {p.thuongHieu}
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-1 text-base">
                    {p.tenSanPham}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {p.moTaChiTiet || "Sản phẩm công nghệ chính hãng chất lượng cao."}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Giá bán</span>
                    <span className="text-base font-black text-red-600">
                      {p.giaBan ? Number(p.giaBan).toLocaleString("vi-VN") + " đ" : "Liên hệ"}
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-2xl bg-slate-50 group-hover:bg-red-600 group-hover:text-white text-slate-700 flex items-center justify-center transition-all shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}