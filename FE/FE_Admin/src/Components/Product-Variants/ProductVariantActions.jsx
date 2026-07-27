import { useEffect, useRef } from "react";

export default function ProductVariantActions({ x, y, onClose, onEdit, onDelete }) {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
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
      className="fixed z-50 bg-white shadow-xl rounded-xl border border-slate-200 py-1.5 w-36 text-sm"
    >
      <button
        onClick={() => {
          onEdit();
          onClose();
        }}
        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-slate-700 font-medium flex items-center gap-2"
      >
        <span>✏️ Sửa</span>
      </button>
      <button
        onClick={() => {
          onDelete();
          onClose();
        }}
        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-red-600 font-medium flex items-center gap-2"
      >
        <span>🗑️ Xóa</span>
      </button>
    </div>
  );
}