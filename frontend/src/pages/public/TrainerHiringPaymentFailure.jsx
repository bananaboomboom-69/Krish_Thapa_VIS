import React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Header from '../../components/Header'
import { MdCancel, MdArrowBack } from 'react-icons/md'

const TrainerHiringPaymentFailure = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const reason = searchParams.get('reason') || 'Payment could not be completed'

  return (
    <>
      <Header />
      <div className="min-h-screen bg-linear-to-br from-red-50 to-orange-100 pt-8 pb-12">
        <div className="max-w-2xl mx-auto px-4">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors"
          >
            <MdArrowBack size={20} />
            Go Back
          </button>

          {/* Failure Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-red-500 to-orange-500 px-8 py-12 text-center">
              <MdCancel className="w-20 h-20 text-white mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-white">Payment Failed</h1>
            </div>

            {/* Content */}
            <div className="p-8">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                <h2 className="text-lg font-semibold text-red-900 mb-2">Payment Could Not Be Processed</h2>
                <p className="text-red-700">
                  {reason}
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-yellow-900 mb-2">What can you do?</h3>
                <ul className="text-yellow-800 text-sm space-y-1 list-disc list-inside">
                  <li>Check your eSewa account balance</li>
                  <li>Verify your payment details are correct</li>
                  <li>Ensure your internet connection is stable</li>
                  <li>Try again with a different payment method</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="flex-1 bg-orange-600 text-white font-semibold py-3 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Try Again
                </button>
                <button
                  onClick={() => navigate('/trainers')}
                  className="flex-1 bg-gray-200 text-gray-900 font-semibold py-3 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Browse Trainers
                </button>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
                <p className="text-sm text-gray-600">
                  Need help? <a href="mailto:support@example.com" className="text-orange-600 font-semibold hover:underline">
                    Contact Support
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default TrainerHiringPaymentFailure
