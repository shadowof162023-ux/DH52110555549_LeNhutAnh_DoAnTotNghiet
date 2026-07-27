// src/Layout/DefaultLayout.jsx
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";


// src/Layout/DefaultLayout.jsx
export default function DefaultLayout({ children }) {
  return (
    // Nền tổng thể sáng và sạch (Slate-50)
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        
        {/* Phần nội dung chính (Main): Bỏ bg-white, để nó trong suốt để làm nổi bật card */}
        <main className="flex-1 p-10 flex items-center justify-center overflow-y-auto">
          
          {/* Card nội dung: Sử dụng màu trắng tinh tế với đổ bóng nhẹ */}
          <div className="w-full max-w-4xl rounded-2xl p-10 bg-white shadow-lg border border-slate-100">
             {children}
          </div>
          
        </main>
      </div>
    </div>
  );
}
