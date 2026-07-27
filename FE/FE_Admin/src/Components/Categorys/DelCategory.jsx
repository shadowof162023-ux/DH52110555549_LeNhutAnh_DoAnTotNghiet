const handleDelete = async (id) => {
    if(window.confirm("Bạn có chắc muốn xóa?")) {
        await categoryService.delete(id);
        fetchData(); // Gọi lại hàm load danh sách để cập nhật UI
    }
};