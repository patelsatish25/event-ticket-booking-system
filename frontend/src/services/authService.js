import api from "./api";

export const loginUser = async (userData) => {
    const response = await api.post("/auth/login", userData);

    return response.data;
};


export const signupUser = async (userData) => {
    const response = await api.post("/auth/signup", userData);

    return response.data;
};

export const getMe = async () => {
    const response = await api.get("/auth/me");
    return response.data.user;
};