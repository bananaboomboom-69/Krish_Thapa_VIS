import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

// Get auth header
const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
};

// ==================== USER HIRING APIs ====================

// Request to hire a trainer
export const requestHiring = async (trainerId, hiringType, notes = "") => {
    try {
        const response = await axios.post(
            `${API_URL}/api/trainer-hiring/hiring/request`,
            { trainerId, hiringType, notes },
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to request hiring");
    }
};

// Get user's active hirings
export const getUserHirings = async () => {
    try {
        const response = await axios.get(
            `${API_URL}/api/trainer-hiring/hiring/my-hirings`,
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to fetch hirings");
    }
};

// Check if user is already enrolled with a trainer
export const checkTrainerEnrollment = async (trainerId) => {
    try {
        const response = await axios.get(
            `${API_URL}/api/trainer-hiring/check-enrollment/${trainerId}`,
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        // Return false if endpoint doesn't exist or error occurs
        return { enrolled: false };
    }
};

// Get specific hiring details
export const getHiringDetails = async (hiringId) => {
    try {
        const response = await axios.get(
            `${API_URL}/api/trainer-hiring/hiring/${hiringId}`,
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to fetch hiring details");
    }
};

// Cancel hiring request
export const cancelHiring = async (hiringId) => {
    try {
        const response = await axios.put(
            `${API_URL}/api/trainer-hiring/hiring/${hiringId}/cancel`,
            {},
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to cancel hiring");
    }
};

// ==================== TRAINER HIRING MANAGEMENT APIs ====================

// Get pending hiring requests for trainer
export const getTrainerHiringRequests = async () => {
    try {
        const response = await axios.get(
            `${API_URL}/api/trainer-hiring/trainer/hiring-requests`,
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to fetch hiring requests");
    }
};

// Accept hiring request
export const acceptHiring = async (hiringId) => {
    try {
        const response = await axios.put(
            `${API_URL}/api/trainer-hiring/trainer/hiring/${hiringId}/accept`,
            {},
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to accept hiring");
    }
};

// Reject hiring request
export const rejectHiring = async (hiringId, rejectionReason = "") => {
    try {
        const response = await axios.put(
            `${API_URL}/api/trainer-hiring/trainer/hiring/${hiringId}/reject`,
            { rejectionReason },
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to reject hiring");
    }
};

// Get trainer's active clients
export const getTrainerClients = async () => {
    try {
        const response = await axios.get(
            `${API_URL}/api/trainer-hiring/trainer/clients`,
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to fetch clients");
    }
};

// ==================== PAYMENT APIs ====================

// Create hiring payment
export const createHiringPayment = async (hiringId, transactionId, amount, paymentDetails) => {
    try {
        const response = await axios.post(
            `${API_URL}/api/trainer-hiring/payment/create`,
            { hiringId, transactionId, amount, paymentDetails },
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to create payment");
    }
};

// Verify hiring payment
export const verifyHiringPayment = async (transactionId) => {
    try {
        const response = await axios.post(
            `${API_URL}/api/trainer-hiring/payment/verify`,
            { transactionId },
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to verify payment");
    }
};

// Get hiring payment details
export const getHiringPayments = async (hiringId) => {
    try {
        const response = await axios.get(
            `${API_URL}/api/trainer-hiring/payment/${hiringId}`,
            { headers: getAuthHeader() }
        );
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to fetch payments");
    }
};
