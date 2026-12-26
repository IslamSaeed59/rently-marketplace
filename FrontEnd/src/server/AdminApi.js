import axios from "axios";
import { API_URL } from "../config";

const BASE_URL = `${API_URL}/admin`;

const getHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  },
});

export const getDashboardStats = async () => {
  const response = await axios.get(`${BASE_URL}/stats`, getHeaders());
  return response.data;
};
