import axios from 'axios'

const API_BASE_URL = 'http://localhost:5001/api'

// Generate payment for trainer hiring
export const generateTrainerHiringPayment = async (hiringId, amount) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post(
      `${API_BASE_URL}/trainer-hiring/payment/generate`,
      { hiringId, amount },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to generate payment')
  }
}

// Verify trainer hiring payment
export const verifyTrainerHiringPayment = async (uuid) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post(
      `${API_BASE_URL}/trainer-hiring/payment/verify`,
      { uuid },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    )
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to verify payment')
  }
}
