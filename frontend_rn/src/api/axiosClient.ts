import axios from "axios";
const duongDan="http://192.168.220.1:8080/api"
const axiosClient= axios.create({
    
    baseURL:duongDan||"http://localhost:8080/api",
    headers: {
        "Content-Type":'application/json'
    },
    // trình duyệt gửi cookie (chứa JSESSIONID) từ FE sang BE khi gọi API khác origin
    withCredentials: true
});

export default axiosClient;