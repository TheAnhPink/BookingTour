import axios from "axios";
const duongDan="http://192.168.220.1:8080/api"
const axiosClient= axios.create({
    
    baseURL:duongDan||"http://localhost:8080/api",
    headers: {
        "Content-Type":'application/json'
    }
});

export default axiosClient;