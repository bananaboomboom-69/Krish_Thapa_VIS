import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

// Create axios instance with auth token
const getAxiosConfig = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    }
  };
};

export const createOrder = async (orderData) => {
  try {
    // Transform cart items to order items format
    const orderItems = orderData.cartItems.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      productName:item.productName,
      price: item.price
    }));

    const payload = {
      items: orderItems,
      deliveryAddress: orderData.placeName,
      latitude: orderData.latitude,
      longitude: orderData.longitude,
      contactNumber: orderData.contactNumber,
      totalAmount: orderData.totalAmount
    };

    const response = await axios.post(`${API_URL}/create`, payload, getAxiosConfig());
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create order');
  }
};

export const getUserOrders = async () => {
  try {
    const response = await axios.get(`${API_URL}/my-orders`, getAxiosConfig());
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch user orders');
  }
};

export const getOrderById = async (orderId) => {
  try {
    const response = await axios.get(`${API_URL}/${orderId}`, getAxiosConfig());
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch order details');
  }
};

export const getAllOrders = async (status = null, page = 1, limit = 20) => {
  try {
    let url = `${API_URL}?page=${page}&limit=${limit}`;
    if (status) {
      url += `&status=${status}`;
    }
    const response = await axios.get(url, getAxiosConfig());
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch orders');
  }
};

export const updateOrderStatus = async (orderId, status, adminNotes = '') => {
  try {
    const response = await axios.patch(
      `${API_URL}/${orderId}/status`, 
      { status, adminNotes },
      getAxiosConfig()
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update order status');
  }
};

export const cancelOrder = async (orderId, reason = '') => {
  try {
    const response = await axios.post(
      `${API_URL}/${orderId}/cancel`,
      { reason },
      getAxiosConfig()
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to cancel order');
  }
};

export const getOrderStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/admin/stats`, getAxiosConfig());
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch order statistics');
  }
};
