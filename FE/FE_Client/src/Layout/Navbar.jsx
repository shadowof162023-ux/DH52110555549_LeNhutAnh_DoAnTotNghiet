import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/?keyword=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate(`/`); // Nếu xóa trống ô tìm kiếm và ấn enter thì về trang chủ gốc
    }
  };

  return (
    <nav className="h-20 w-full bg-white border-b border-slate-100 shadow-sm flex items-center justify-between px-8 sticky top-0 z-50">
      
      {/* Logo thương hiệu */}
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-red-600/20 group-hover:scale-105 transition-all">
          L
        </div>
        <span className="text-2xl font-black tracking-tight text-slate-900">
          LNA<span className="text-red-600">shop</span>
        </span>
      </Link>

      {/* Ô tìm kiếm sản phẩm theo từ khóa */}
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md mx-6">
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm kiếm sản phẩm, thương hiệu..." 
          className="w-full pl-4 pr-12 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 placeholder-slate-400 text-sm focus:outline-none focus:border-red-600 focus:bg-white transition-all shadow-inner"
        />
        <button 
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-all shadow-sm cursor-pointer"
          title="Tìm kiếm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </form>

      {/* Khu vực điều hướng */}
      <div className="flex items-center gap-3">
        <Link 
          to="/cart" 
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
        >
          <span>Giỏ hàng</span>
        </Link>

        <Link 
          to="/orders" 
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
        >
          <span>Đơn hàng</span>
        </Link>

        <Link 
          to="/account" 
          className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-extrabold hover:bg-slate-200 transition-all shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </Link>
      </div>
    </nav>
  );
}