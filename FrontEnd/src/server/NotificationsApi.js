import axios from "axios";
import { API_URL } from "../config";

const BASE_URL = `${API_URL}/notifications`;

const getHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const getNotifications = async () => {
  const response = await axios.get(BASE_URL, getHeaders());
  return response.data;
};

export const markAsRead = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/read`, {}, getHeaders());
  return response.data;
};

export const markAllAsRead = async () => {
  const response = await axios.put(`${BASE_URL}/read-all`, {}, getHeaders());
  return response.data;
};
