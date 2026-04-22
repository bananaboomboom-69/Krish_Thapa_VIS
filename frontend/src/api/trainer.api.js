import axios from "axios";

const API_URL = "http://localhost:5001/api/trainer";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};

/**
 * Update trainer's pricing for online and offline sessions
 * @param {Object} pricingData - { onlinePrice, offlinePrice }
 * @returns {Promise} Updated trainer data
 */
export const updateTrainerPricing = async (pricingData) => {
  try {
    const response = await axios.put(
      `${API_URL}/pricing`,
      {
        onlinePrice: pricingData.onlinePrice,
        offlinePrice: pricingData.offlinePrice,
      },
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to update pricing"
    );
  }
};

/**
 * Get trainer's current profile with pricing info
 * @returns {Promise} Trainer profile data
 */
export const getTrainerProfile = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/profile`,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch trainer profile"
    );
  }
};
