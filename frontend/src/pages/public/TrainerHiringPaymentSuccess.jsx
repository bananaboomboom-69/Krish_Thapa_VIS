import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import { MdCheckCircle, MdArrowBack } from 'react-icons/md'
import { verifyTrainerHiringPayment } from '../../api/payment.api'

const TrainerHiringPaymentSuccess = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [verifying, setVerifying] = useState(true)
  const [error, setError] = useState(null)
  const [paymentData, setPaymentData] = useState(null)

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const uuid = searchParams.get('data')
        
        if (!uuid) {
          setError('No payment UUID provided')
          setVerifying(false)
          return
        }
        // decode the uuid if it's URL-encoded

        

        const result = await verifyTrainerHiringPayment(uuid)
        setPaymentData(result)
        setVerifying(false)
      } catch (err) {
        setError(err.message || 'Payment verification failed')
        setVerifying(false)
      }
    }

    verifyPayment()
  }, [searchParams])

  return (
    <>
      <Header />
      <div className="min-h-screen bg-linear-to-br from-green-50 to-green-100 pt-8 pb-12">
        <div className="max-w-2xl mx-auto px-4">
          {/* Back Button */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors"
          >
            <MdArrowBack size={20} />
            Go Home
          </button>

          {/* Success Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-green-500 to-emerald-500 px-8 py-12 text-center">
              {verifying ? (
                <>
                  <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h1 className="text-2xl font-bold text-white">Verifying Payment...</h1>
                </>
              ) : error ? (
                <>
                  <div className="text-5xl mb-4">❌</div>
                  <h1 className="text-3xl font-bold text-white">Payment Verification Failed</h1>
                </>
              ) : (
                <>
                  <MdCheckCircle className="w-20 h-20 text-white mx-auto mb-4" />
                  <h1 className="text-3xl font-bold text-white">Payment Successful!</h1>
                </>
              )}
            </div>

            {/* Content */}
            <div className="p-8">
              {error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                  <p className="text-red-700 font-semibold mb-2">Error</p>
                  <p className="text-red-600">{error}</p>
                </div>
              ) : verifying ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">Please wait while we verify your payment with eSewa...</p>
                </div>
              ) : paymentData ? (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                    <h2 className="text-lg font-semibold text-green-900 mb-4">Transaction Details</h2>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transaction ID</span>
                        <span className="font-mono text-gray-900">
                          {paymentData.payment?.transaction_uuid}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Amount Paid</span>
                        <span className="font-semibold text-gray-900">
                          Rs. {parseFloat(paymentData.payment?.amount).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status</span>
                        <span className="px-3 py-1 bg-green-200 text-green-900 rounded-full text-sm font-semibold">
                          {paymentData.payment?.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-blue-900 text-sm">
                      ✓ Your hiring payment has been verified successfully. The trainer will be notified about your hiring request.
                    </p>
                  </div>
                </>
              ) : null}

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => navigate('/user/trainers')}
                  className="flex-1 bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  View My Trainers
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 bg-gray-200 text-gray-900 font-semibold py-3 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Go Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default TrainerHiringPaymentSuccess
