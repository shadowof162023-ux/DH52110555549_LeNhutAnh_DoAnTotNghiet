import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import productApi from "../../services/productApi";
import productVariantApi from "../../services/productVariantApi";

export default function ProductDetail() {
  const { id } = useParams();
  
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedStorage, setSelectedStorage] = useState("");
  
  const [currentVariant, setCurrentVariant] = useState(null);
  const [activeImage, setActiveImage] = useState("");

  // Hàm hỗ trợ lấy giá trị Màu sắc hoặc Dung lượng từ mảng attributes của biến thể
  const getAttrValue = (variant, attrName) => {
    if (!variant || !variant.attributes) return "";
    const found = variant.attributes.find(
      (attr) => attr.tenThuocTinh?.toLowerCase() === attrName.toLowerCase()
    );
    return found ? found.giaTri : "";
  };

  // 1. Gọi API lấy thông tin sản phẩm và danh sách biến thể
  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const prodRes = await productApi.getProductById(id);
        setProduct(prodRes);

        const varRes = await productVariantApi.getVariantsByProductId(id);
        const variantList = Array.isArray(varRes) ? varRes : (varRes?.data || []);
        setVariants(variantList);

        if (variantList.length > 0) {
          const firstVariant = variantList[0];
          
          const color = getAttrValue(firstVariant, "Màu sắc");
          const storage = getAttrValue(firstVariant, "Dung lượng");

          setSelectedColor(color);
          setSelectedStorage(storage);
          setCurrentVariant(firstVariant);
          
          setActiveImage(
            firstVariant.hinhAnh || 
            prodRes?.hinhAnhDaiDien || 
            prodRes?.hinhAnh || 
            "https://via.placeholder.com/400"
          );
        }
      } catch (error) {
        console.error("Lỗi khi tải chi tiết sản phẩm:", error);
      }
    };

    fetchProductData();
  }, [id]);

  // 2. Lắng nghe khi người dùng bấm chọn lại Màu sắc hoặc Dung lượng
  useEffect(() => {
    if (variants.length > 0) {
      const found = variants.find((v) => {
        const vColor = getAttrValue(v, "Màu sắc");
        const vStorage = getAttrValue(v, "Dung lượng");
        return vColor === selectedColor && vStorage === selectedStorage;
      });

      if (found) {
        setCurrentVariant(found);
        if (found.hinhAnh) {
          setActiveImage(found.hinhAnh);
        }
      }
    }
  }, [selectedColor, selectedStorage, variants]);

  // ĐÃ SỬA: Chuyển Set thành Array trước khi filter để tránh lỗi Set.filter is not a function
  const uniqueColors = Array.from(new Set(variants.map((v) => getAttrValue(v, "Màu sắc")))).filter(Boolean);
  const uniqueStorages = Array.from(new Set(variants.map((v) => getAttrValue(v, "Dung lượng")))).filter(Boolean);

  if (!product) {
    return <div className="text-center py-20 text-slate-500">Đang tải thông tin sản phẩm...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 bg-white rounded-2xl shadow-sm mt-6 grid grid-cols-1 md:grid-cols-12 gap-8">
      
      {/* ================= CỘT TRÁI: HÌNH ẢNH ================= */}
      <div className="md:col-span-7 flex flex-col gap-4">
        <div className="border border-slate-200 rounded-2xl p-4 flex items-center justify-center bg-slate-50 h-[450px]">
          <img
            src={activeImage}
            alt={product.tenSanPham}
            className="max-h-full max-w-full object-contain transition-all duration-300"
          />
        </div>
      </div>

      {/* ================= CỘT PHẢI: THÔNG TIN & BIẾN THỂ ================= */}
      <div className="md:col-span-5 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{product.tenSanPham}</h1>
          
          <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
            <span>Mã sản phẩm: {product.maSanPham}</span>
            <span className="text-amber-500 font-medium">★ 5.0 (Đánh giá)</span>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl mb-6 border border-slate-100">
            <div className="text-3xl font-extrabold text-red-600">
              {currentVariant?.giaBan 
                ? Number(currentVariant.giaBan).toLocaleString("vi-VN") + " đ" 
                : "Liên hệ"}
            </div>
          </div>

          {/* DANH SÁCH NÚT DUNG LƯỢNG */}
          {uniqueStorages.length > 0 && (
            <div className="mb-5">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Dung lượng:</label>
              <div className="flex flex-wrap gap-2.5">
                {uniqueStorages.map((storage) => (
                  <button
                    key={storage}
                    onClick={() => setSelectedStorage(storage)}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                      selectedStorage === storage
                        ? "border-red-600 bg-red-50 text-red-600 shadow-sm"
                        : "border-slate-200 text-slate-700 hover:border-slate-300 bg-white"
                    }`}
                  >
                    {storage}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* DANH SÁCH NÚT MÀU SẮC */}
          {uniqueColors.length > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Màu sắc:</label>
              <div className="flex flex-wrap gap-2.5">
                {uniqueColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all flex items-center gap-2 ${
                      selectedColor === color
                        ? "border-red-600 bg-red-50 text-red-600 shadow-sm"
                        : "border-slate-200 text-slate-700 hover:border-slate-300 bg-white"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* NÚT MUA HÀNG */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              alert(`Đã chọn mua:\n- Biến thể ID: ${currentVariant?.maBienThe}\n- Màu: ${selectedColor}\n- Dung lượng: ${selectedStorage}`);
            }}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-100 transition-all text-lg"
          >
            MUA NGAY
          </button>
          <button
            onClick={() => {
              alert(`Đã thêm mã biến thể ${currentVariant?.maBienThe} vào giỏ hàng!`);
            }}
            className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold py-3.5 rounded-xl transition-all border border-blue-200"
          >
            Thêm vào giỏ hàng
          </button>
        </div>

      </div>
    </div>
  );
}