import { useEffect, useRef } from "react";

export default function InventoryActions({ x, y, onClose, onEdit }) {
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
      className="fixed bg-white shadow-xl border border-slate-200 rounded-xl py-2 w-44 z-50 text-sm"
      style={{ top: y, left: x }}
    >
      <button
        onClick={() => {
          onEdit();
          onClose();
        }}
        className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium transition"
      >
        <span>✏️</span> Cập nhật / Sửa kho
      </button>
    </div>
  );
}