import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdClose, MdWarning } from 'react-icons/md';
import { requestHiring } from '../api/trainerHiring.api';

const HireModal = ({ trainer, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const [hiringType, setHiringType] = useState('online');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await requestHiring(trainer.id, hiringType, notes);
      
      // For online hiring, redirect to payment page
      // For offline, show success message
      if (hiringType === 'online') {
        alert('Please proceed with payment to complete the hiring');
        // Navigate to payment/checkout page
        navigate('/payment/trainer-hiring', { 
          state: { 
            hiringId: result.hiring.id, 
            amount: result.hiring.price,
            trainer
          } 
        });
      } else {
        alert('Hiring request sent! Wait for trainer to accept.');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const price = hiringType === 'online' ? trainer.online_price : trainer.offline_price;

  return (
    <div className="fixed inset-0 backdrop-blur-2xl bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Hire {trainer.username}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <MdClose size={24} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
              <MdWarning className="text-red-600 shrink-0 mt-0.5" size={20} />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Hiring Type Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              Training Type
            </label>
            <div className="space-y-2">
              {/* Online Option */}
              <label className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all"
                style={{
                  borderColor: hiringType === 'online' ? '#F7C707' : '#e5e7eb',
                  backgroundColor: hiringType === 'online' ? '#fffbeb' : '#f9fafb'
                }}>
                <input
                  type="radio"
                  value="online"
                  checked={hiringType === 'online'}
                  onChange={(e) => setHiringType(e.target.value)}
                  className="w-4 h-4 mt-1 cursor-pointer"
                />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Online Training</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Train remotely via video calls, messaging, and online resources
                  </p>
                  {trainer.online_price && (
                    <p className="text-lg font-bold text-[#F7C707] mt-2">
                      NPR {parseFloat(trainer.online_price).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </p>
                  )}
                </div>
              </label>

              {/* Offline Option */}
              <label className="flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all"
                style={{
                  borderColor: hiringType === 'offline' ? '#F7C707' : '#e5e7eb',
                  backgroundColor: hiringType === 'offline' ? '#fffbeb' : '#f9fafb'
                }}>
                <input
                  type="radio"
                  value="offline"
                  checked={hiringType === 'offline'}
                  onChange={(e) => setHiringType(e.target.value)}
                  className="w-4 h-4 mt-1 cursor-pointer"
                />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Offline Training</p>
                  <p className="text-sm text-gray-600 mt-1">
                    In-person training within {trainer.radius}km radius of trainer's location
                  </p>
                  {trainer.offline_price && (
                    <p className="text-lg font-bold text-[#F7C707] mt-2">
                      NPR {parseFloat(trainer.offline_price).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </p>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell the trainer about your goals, schedule preferences, etc."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F7C707] resize-none"
              rows="3"
            />
          </div>

          {/* Price Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700 font-semibold">Total Price:</span>
              <span className="text-2xl font-bold text-[#F7C707]">
                NPR {price ? parseFloat(price).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                }) : '0.00'}
              </span>
            </div>
            {hiringType === 'online' && (
              <p className="text-xs text-gray-600 mt-2">
                Payment will be processed securely via eSewa
              </p>
            )}
            {hiringType === 'offline' && (
              <p className="text-xs text-gray-600 mt-2">
                Confirm this request and coordinate with trainer for schedule
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !price}
              className="flex-1 px-4 py-3 bg-[#F7C707] text-gray-900 font-semibold rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing...' : hiringType === 'online' ? 'Pay Now' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HireModal;
