import axios from 'axios';

const API_URL = 'http://localhost:8080/api/promotions';

export const promotionService = {
    getAllPromotions: async () => {
        const response = await axios.get(API_URL);
        return response.data;
    },

    createPromotion: async (promotionData) => {
        const response = await axios.post(`${API_URL}/add`, promotionData);
        return response.data;
    },

    validatePromotion: async (code) => {
        const response = await axios.get(`${API_URL}/check/${code}`);
        return response.data;
    }
};