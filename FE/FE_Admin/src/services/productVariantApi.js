import axios from 'axios';

const API_URL = 'http://localhost:8080/api/product-variants'; // Sửa lại port nếu cần

export const getAllVariants = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

export const getVariantsByProductId = async (productId) => {
    const response = await axios.get(`${API_URL}/product/${productId}`);
    return response.data;
};

export const createVariant = async (variantData) => {
    const response = await axios.post(API_URL, variantData);
    return response.data;
};

export const updateVariant = async (id, variantData) => {
    const response = await axios.put(`${API_URL}/${id}`, variantData);
    return response.data;
};

export const deleteVariant = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
};