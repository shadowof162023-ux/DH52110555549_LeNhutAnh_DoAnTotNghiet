import React from 'react';
import { Link } from 'react-router-dom'; // 1. Import Link từ react-router-dom

export default function Navbar() {
  return (
    <nav className="h-16 w-full bg-white border-b border-slate-200 flex items-center justify-between px-6 z-50">
      
      {/* Logo - Có thể cho bấm về trang chủ */}
      <Link to="/" className="flex items-center gap-3">
        <span className="text-xl font-bold text-slate-800">Admin</span>
      </Link>

      {/* Search */}
      <div className="relative w-1/3">
        <input 
          type="text" 
          placeholder="Tìm kiếm..." 
          className="w-full pl-4 pr-4 py-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white transition-all"
        />
      </div>

      {/* 2. Bọc Avatar trong thẻ Link để chuyển sang trang account */}
      <Link 
        to="/account" 
        className="w-10 h-10 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 font-semibold hover:bg-slate-300 transition-all cursor-pointer"
        title="Trang tài khoản"
      >
        AD
      </Link>
    </nav>
  );
}