import { useEffect, useRef } from "react";

export default function ProductActions({ x, y, onClose, onEdit, onDelete }) {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      style={{ top: y, left: x }}
      className="fixed z-50 bg-white border border-slate-200 rounded-xl shadow-xl py-2 w-44 text-sm font-medium text-slate-700 animate-in fade-in zoom-in-95 duration-100"
    >
      <button
        onClick={() => {
          onEdit();
          onClose();
        }}
        className="w-full text-left px-4 py-2 hover:bg-indigo-50 hover:text-indigo-600 transition flex items-center space-x-2"
      >
        <span>✏️ Chỉnh sửa</span>
      </button>
      <button
        onClick={() => {
          onDelete();
          onClose();
        }}
        className="w-full text-left px-4 py-2 hover:bg-rose-50 hover:text-rose-600 transition flex items-center space-x-2 text-rose-600"
      >
        <span>🗑️ Xóa sản phẩm</span>
      </button>
    </div>
  );
}