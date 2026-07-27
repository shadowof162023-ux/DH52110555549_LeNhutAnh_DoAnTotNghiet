// src/Components/Navbar.jsx
export default function Navbar() {
  return (
    <nav className="h-16 w-full bg-white border-b border-slate-200 flex items-center justify-between px-6 z-50">
      
      {/* Logo */}
      <div className="flex items-center gap-3">
        <img src="https://flowbite.com/docs/images/logo.svg" alt="Logo" className="h-8" />
        <span className="text-xl font-bold text-slate-800">Flowbite</span>
      </div>

      {/* Search - Thay đổi màu sắc sang tông trung tính */}
      <div className="relative w-1/3">
        <input 
          type="text" 
          placeholder="Tìm kiếm..." 
          className="w-full pl-4 pr-4 py-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white transition-all"
        />
      </div>

      {/* Avatar - Thêm màu nhẹ để không bị trống */}
      <div className="w-10 h-10 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 font-semibold">
        AD
      </div>
    </nav>
  );
}