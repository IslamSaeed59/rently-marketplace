import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getMyFavorites, toggleFavorite } from "../server/ProductsApi";

// The ids of the products the signed-in user saved, and a way to change them.
const useFavorites = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState(new Set());

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    getMyFavorites()
      .then((items) => setFavorites(new Set(items.map((item) => item.product_id))))
      .catch((error) => console.error("Error fetching favorites:", error));
  }, []);

  const toggle = async (productId) => {
    if (!localStorage.getItem("token")) {
      toast.info("Please login to manage favorites.");
      navigate("/login");
      return;
    }
    try {
      const { isFavorite, message } = await toggleFavorite(productId);
      setFavorites((current) => {
        const next = new Set(current);
        if (isFavorite) next.add(productId);
        else next.delete(productId);
        return next;
      });
      toast.success(message);
    } catch {
      toast.error("Failed to update favorites");
    }
  };

  return { favorites, toggle };
};

export default useFavorites;
