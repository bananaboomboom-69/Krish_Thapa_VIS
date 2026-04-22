import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MdLocationOn, MdPhone } from 'react-icons/md';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { isEmpty, isValidPhone } from '../../utils/validation';
import { createOrder } from '../../api/order.api';
import { ToastContainer,toast } from 'react-toastify';

// Custom yellow marker icon
const createYellowMarker = () => {
  return L.icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDMyIDQwIj48cGF0aCBmaWxsPSIjRkJCQzA0IiBkPSJNMTYgMEM5IDAgNCAxNCA0IDIwYzAgNCA5IDIwIDE2IDIwczEyLTE2IDEyLTIwYzAtNi01LTIwLTEyLTIweiIvPjwvc3ZnPg==',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40]
  });
};

// Map click handler component
const MapClickHandler = ({ setFormData, formData }) => {
  const map = useMap();

  React.useEffect(() => {
    const handleMapClick = (e) => {
      const { lat, lng } = e.latlng;
      setFormData((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
        placeName: `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`
      }));
    };

    map.on('click', handleMapClick);
    return () => map.off('click', handleMapClick);
  }, [map, setFormData]);

  return null;
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);
  
  const cartItems = useSelector((state) => {
    console.log('Cart state:', state.cart);
    return state.cart?.items || [];
  });
  const totalAmount = useSelector((state) => state.cart?.total || 0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  const [formData, setFormData] = useState({
    latitude: 27.7172,
    longitude: 85.3240,
    placeName: 'Kathmandu, Nepal',
    contactNumber: user?.contact || ''
  });

  const handleUseCurrentLocation = () => {
    setGeoLoading(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setGeoLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          latitude,
          longitude,
          placeName: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`
        }));
        setShowMap(true);
        setGeoLoading(false);
      },
      (err) => {
        let errorMsg = 'Unable to get your location';
        if (err.code === err.PERMISSION_DENIED) {
          errorMsg = 'Location permission denied. Please enable location access in your browser settings.';
        }
        setError(errorMsg);
        setGeoLoading(false);
      }
    );
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setError('');
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (isEmpty(formData.placeName)) {
      toast.error('Please select delivery location');
      return false;
    }

    if (isEmpty(formData.contactNumber)) {
      toast.error('Please enter contact number');
      return false;
    }

    if (!isValidPhone(formData.contactNumber)) {
      toast.error('Please enter a valid contact number');
      return false;
    }

    if (!formData.latitude || !formData.longitude) {
      toast.error('Please select a valid location');
      return false;
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      console.log("Cart items",cartItems)
      const result = await createOrder({
        cartItems,
        totalAmount,
        latitude: formData.latitude,
        longitude: formData.longitude,
        placeName: formData.placeName,
        contactNumber: formData.contactNumber
      });

      // If payment data is returned, redirect to eSewa
      if (result.payment) {
        setSuccess('Order created! Redirecting to payment...');
        setTimeout(() => {
          // Submit form to eSewa
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
          form.style.display = 'none';

          Object.entries(result.payment).forEach(([key, value]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value;
            form.appendChild(input);
          });

          document.body.appendChild(form);
          form.submit();
        }, 500);
      } else {
        setSuccess('Order created successfully! Redirecting...');
        setTimeout(() => {
          navigate('/user/orders');
        }, 1500);
      }
    } catch (err) {
      setError(err.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please login to checkout</h2>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light"/>
      {/* Header */}
      <div className="bg-white border-b border-yellow-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800">Checkout</h1>
          <p className="text-gray-600 mt-1">Complete your order details</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error/Success Messages */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
                  {success}
                </div>
              )}

              {/* Location Section */}
              <div className="bg-white rounded-lg shadow-md border border-yellow-100 p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <MdLocationOn className="text-yellow-600" size={24} />
                  Delivery Location
                </h2>

                {/* Map */}
                <div className="mb-6">
                  {!showMap ? (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => setShowMap(true)}
                        className="w-full bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 transition duration-200"
                      >
                        📍 Open Map to Select Location
                      </button>
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={geoLoading}
                        className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 disabled:bg-blue-400 transition duration-200 flex items-center justify-center gap-2"
                      >
                        {geoLoading ? (
                          <>
                            <span className="animate-spin">⏳</span> Getting your location...
                          </>
                        ) : (
                          <>
                            📌 Use My Current Location
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="rounded-lg overflow-hidden border-2 border-yellow-400 shadow-lg">
                        <MapContainer
                          center={[formData.latitude, formData.longitude]}
                          zoom={8}
                          style={{ height: '400px', width: '100%' }}
                        >
                          <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; OpenStreetMap contributors'
                          />
                          <Marker
                            position={[formData.latitude, formData.longitude]}
                            icon={createYellowMarker()}
                          >
                            <Popup>
                              <div className="text-center">
                                <p className="font-bold text-yellow-700">Selected Location</p>
                                <p className="text-xs text-gray-600">{formData.placeName}</p>
                              </div>
                            </Popup>
                          </Marker>
                          <MapClickHandler setFormData={setFormData} formData={formData} />
                        </MapContainer>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowMap(false)}
                        className="mt-3 w-full bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition font-medium"
                      >
                        Hide Map
                      </button>
                      <p className="text-sm text-gray-600 mt-3 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                        ✓ Click anywhere on the map to select delivery location
                      </p>
                    </div>
                  )}
                </div>

                {/* Place Name */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Location Address / Landmark
                  </label>
                  <input
                    type="text"
                    name="placeName"
                    value={formData.placeName}
                    onChange={handleInputChange}
                    placeholder="Enter your area/landmark..."
                    className="w-full px-4 py-2 border-2 border-yellow-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
                  />
                  <p className="text-xs text-gray-500 mt-2 bg-blue-50 p-2 rounded">
                    📍 Coordinates: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                  </p>
                </div>

                {/* Contact Number */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <MdPhone size={16} className="text-yellow-600" />
                      Contact Number for Delivery
                    </div>
                  </label>
                  <input
                    type="tel"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleInputChange}
                    placeholder="98XXXXXXXX"
                    className="w-full px-4 py-2 border-2 border-yellow-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-500 text-white py-3 rounded-lg font-bold text-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 shadow-md hover:shadow-lg"
              >
                {loading ? '⏳ Creating Order...' : '✓ Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-lg shadow-md border-2 border-yellow-200 p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                <span className="text-2xl">📦</span> Order Summary
              </h2>

              {/* Items */}
              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                {cartItems.length > 0 ? (
                  cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm pb-3 border-b border-yellow-100">
                      <div>
                        <p className="font-medium text-gray-800">{item.productName}</p>
                        <p className="text-gray-500 text-xs">x{item.quantity}</p>
                      </div>
                      <p className="font-semibold text-yellow-600">
                        Rs. {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 text-center py-8">🛒 Your cart is empty</p>
                )}
              </div>

              {/* Totals */}
              <div className="border-t-2 border-yellow-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">Rs. {totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery:</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-4 border-t-2 border-yellow-200">
                  <span>Total:</span>
                  <span className="text-yellow-600">Rs. {totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
