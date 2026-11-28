
import api from "../../lib/axios";

export const loginAdminUser = async (userData) => {
  const { data } = await api.post("/admin/login", {
    email: userData.email,
    password: userData.password,
  });
  return data
};


export const getAdminByToken = async () => {
  const response = await api.get('/admin/me');
  return response.data;
};
