import api from "../../lib/axios"

export const getAllProvidersByService = async()=>{
     const response =await api.get('/providers/')
      return response?.data
}