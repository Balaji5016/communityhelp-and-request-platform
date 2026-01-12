const API_URL = "http://127.0.0.1:5000/api/requests";

export const helpService = {
    getRequests: async () => {
        const response = await fetch(API_URL);
        return await response.json();
    },
    createRequest: async (requestData) => {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestData)
        });
        return await response.json();
    }
};