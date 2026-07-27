// Trong CategoryActions.jsx
export default function CategoryActions({ x, y, onClose, onEdit, onDelete }) {
  return (
    <div style={{ top: y, left: x, position: 'absolute' }} className="bg-white border shadow-lg">
      <button onClick={onEdit} className="block w-full p-2 hover:bg-slate-100">Sửa</button>
      <button onClick={onDelete} className="block w-full p-2 hover:bg-red-50 text-red-600">Xóa</button>
    </div>
  );
}