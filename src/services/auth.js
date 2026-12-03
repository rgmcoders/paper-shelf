import axios from "axios";
import { getToken } from "../utils/auth";

export const fetchUserFromServer = async () => {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return res.data.user;
  } catch (error) {
    console.log("Failed to fetch user from server");
    console.error(error.message);
    return null;
  }
};