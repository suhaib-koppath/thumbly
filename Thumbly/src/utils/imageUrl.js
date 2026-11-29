const imageUrl = (Endpoint)=>{
    const rawApiUrl = import.meta.env.VITE_API_URL?.trim() || "http://localhost:5000";
    return  `${rawApiUrl}${Endpoint}`
}

export default imageUrl