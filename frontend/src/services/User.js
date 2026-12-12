
import api from "./api";

export const getUser = async () => {
    const response = await api.get("/users");
    console.log(response.data)
    return response.data;
};

export const getUserById=async(userId)=>{
 const response = await api.get(`/users/${userId}/user`);
 console.log(response.data.data)
 return response
}

export const updateUserRoles=async(userId,selectedRole)=>{
    const response=await api.put(`/users/${userId}/role`, {
        role: selectedRole
    })
}