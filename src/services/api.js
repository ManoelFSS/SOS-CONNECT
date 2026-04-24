import axios from "axios";

const api = axios.create({
  baseURL: "https://sos-enchente-api.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

// Initialize token from localStorage if present
const token = localStorage.getItem("token");
if (token) {
  setAuthToken(token);
}

export default api;
