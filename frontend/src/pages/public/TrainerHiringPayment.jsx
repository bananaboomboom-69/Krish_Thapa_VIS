import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import { MdArrowBack, MdCheckCircle, MdError } from 'react-icons/md'
import { generateTrainerHiringPayment } from '../../api/payment.api'

const TrainerHiringPayment = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { hiringId, amount, trainer } = location.state || {}

  useEffect(() => {
    if (!hiringId || !amount) {
      setError('Invalid payment request. Missing required information.')
    }
  }, [hiringId, amount])

  const handlePayment = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const paymentData = await generateTrainerHiringPayment(hiringId, amount)
      console.log("Received payment data from backend:", paymentData)
      
      // Redirect to eSewa
      if (paymentData.formUrl) {

        window.location.href = paymentData.formUrl
      } else {
        // Fallback: submit form directly
        const form = document.createElement('form')
        form.method = 'POST'
        form.action = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
        form.style.display = 'none'

        Object.entries(paymentData).forEach(([key, value]) => {
            console.log(`Adding form field: ${key} = ${value}`)
          const input = document.createElement('input')
          input.type = 'hidden'
          input.name = key
          input.value = value
          form.appendChild(input)
        })

        document.body.appendChild(form)
        form.submit()
      }
    } catch (err) {
      setError(err.message || 'Failed to initiate payment')
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 pt-8 pb-12">
        <div className="max-w-2xl mx-auto px-4">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors"
          >
            <MdArrowBack size={20} />
            Go Back
          </button>

          {/* Payment Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-[#F7C707] to-yellow-500 px-8 py-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Complete Your Trainer Hiring Payment
              </h1>
              <p className="text-gray-800 text-sm">Secure payment via eSewa</p>
            </div>

            {/* Content */}
            <div className="p-8">
              {error ? (
                <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <div className="flex items-start gap-3">
                    <MdError className="text-red-500 shrink-0 mt-0.5" size={24} />
                    <div>
                      <h3 className="font-semibold text-red-900 mb-1">Payment Error</h3>
                      <p className="text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
                
                <div className="space-y-3">
                  {trainer && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Trainer</span>
                        <span className="font-semibold text-gray-900">
                          {trainer.username || trainer.email}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Specialization</span>
                        <span className="font-semibold text-gray-900">
                          {trainer.specialization}
                        </span>
                      </div>
                    </>
                  )}

                  <div className="border-t border-gray-200 my-4 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Amount to Pay</span>
                      <span className="text-2xl font-bold text-[#F7C707]">
                        Rs. {parseFloat(amount).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">Secure Payment</h3>
                    <p className="text-sm text-blue-800">
                      Your payment will be processed securely through eSewa
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Button */}
              <form onSubmit={handlePayment}>
                <button
                  type="submit"
                  disabled={loading || !!error}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all ${
                    loading || error
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-[#F7C707] text-gray-900 hover:bg-yellow-600 active:scale-95'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </div>
                  ) : (
                    'Proceed to Payment (eSewa)'
                  )}
                </button>
              </form>

              {/* Info */}
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-sm text-gray-700">
                  <strong>Note:</strong> You will be redirected to eSewa to complete your payment. Please have your eSewa account details ready.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default TrainerHiringPayment
