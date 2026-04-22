import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';


import { getAllOrders, updateOrderStatus, getOrderStats } from '../../../api/order.api';
import { MdShoppingBag } from 'react-icons/md';

const AdminOrdersPage = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);

  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [ordersRes, statsRes] = await Promise.all([
        getAllOrders(filterStatus === 'all' ? null : filterStatus),
        getOrderStats()
      ]);
      setOrders(ordersRes.data || []);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [filterStatus]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      setStatusUpdateLoading(orderId);
      await updateOrderStatus(orderId, newStatus, adminNotes);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
      setSelectedOrder(null);
      setAdminNotes('');
    } catch (err) {
      setError(err.message || 'Failed to update order status');
    } finally {
      setStatusUpdateLoading(null);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-gray-100 text-gray-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-yellow-100 text-yellow-800',
      delivered: 'bg-green-100 text-green-800',
      completed: 'bg-green-200 text-green-900',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || colors.pending;
  };

  const getNextStatuses = (currentStatus) => {
    const transitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: ['completed'],
      completed: [],
      cancelled: []
    };
    return transitions[currentStatus] || [];
  };

  if (loading && !orders.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter((order) => order.status === filterStatus);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-4">
            <MdShoppingBag size={32} className="text-blue-500" />
            <h1 className="text-3xl font-bold text-gray-800">Order Management</h1>
          </div>

          {/* Stats Grid */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-600">{stats.pending}</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Shipped</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.shipped}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-2xl font-bold text-green-600">{stats.delivered}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-2xl font-bold text-purple-600">Rs. {parseFloat(stats.revenue || 0).toFixed(0)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'completed', 'cancelled'].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  filterStatus === status
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            )
          )}
        </div>

        {/* Orders Table */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <MdShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No orders found</h3>
            <p className="text-gray-500">No orders match the selected filter.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Order</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Customer</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Items</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Total</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order, idx) => (
                  <tr
                    key={order.id}
                    className={`border-b hover:bg-gray-50 transition ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800">{order.orderNumber}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-800">{order.user?.username || 'N/A'}</p>
                        <p className="text-sm text-gray-600">{order.user?.email || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">
                        {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="font-semibold text-gray-800">
                        Rs. {parseFloat(order.totalAmount).toFixed(2)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition text-sm"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => {
            setSelectedOrder(null);
            setAdminNotes('');
          }}
          onStatusUpdate={handleStatusUpdate}
          getNextStatuses={getNextStatuses}
          statusUpdateLoading={statusUpdateLoading}
          adminNotes={adminNotes}
          setAdminNotes={setAdminNotes}
        />
      )}
    </div>
  );
};

// Order Detail Modal Component
const OrderDetailModal = ({
  order,
  onClose,
  onStatusUpdate,
  getNextStatuses,
  statusUpdateLoading,
  adminNotes,
  setAdminNotes
}) => {
  const nextStatuses = getNextStatuses(order.status);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">{order.orderNumber}</h2>
            <p className="text-sm text-gray-600">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Customer Info */}
          <div>
            <h3 className="font-bold text-lg mb-3">Customer Information</h3>
            <div className="bg-gray-50 p-4 rounded space-y-2">
              <p>
                <span className="font-semibold">Name:</span> {order.user?.username || 'N/A'}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {order.user?.email || 'N/A'}
              </p>
              <p>
                <span className="font-semibold">Phone:</span> {order.contactNumber}
              </p>
              <p>
                <span className="font-semibold">Delivery Location:</span> {order.placeName}
              </p>
              <p>
                <span className="font-semibold">Coordinates:</span> {order.latitude},
                {order.longitude}
              </p>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="font-bold text-lg mb-3">Order Items</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between bg-gray-50 p-4 rounded">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{item.productName}</p>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    {item.productImage && (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-12 h-12 mt-2 rounded object-cover"
                      />
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Rs. {parseFloat(item.price).toFixed(2)}</p>
                    <p className="font-semibold text-gray-800">
                      Rs. {parseFloat(item.subtotal).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="border-t pt-4">
            <div className="flex justify-between text-lg font-bold mb-4">
              <span>Total Amount:</span>
              <span className="text-green-500">Rs. {parseFloat(order.totalAmount).toFixed(2)}</span>
            </div>
          </div>

          {/* Status Management */}
          <div>
            <h3 className="font-bold text-lg mb-3">Status Management</h3>
            <div className="bg-blue-50 p-4 rounded mb-4">
              <p className="text-sm text-gray-600 mb-2">Current Status:</p>
              <p className="text-xl font-bold text-blue-600 mb-3">{order.status.toUpperCase()}</p>
              {nextStatuses.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Update Status To:</p>
                  <div className="flex gap-2 flex-wrap">
                    {nextStatuses.map((status) => (
                      <button
                        key={status}
                        onClick={() => onStatusUpdate(order.id, status)}
                        disabled={statusUpdateLoading === order.id}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition text-sm"
                      >
                        {statusUpdateLoading === order.id ? 'Updating...' : `→ ${status.toUpperCase()}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {nextStatuses.length === 0 && (
                <p className="text-sm text-gray-500 italic">
                  No further status updates available for this order
                </p>
              )}
            </div>
          </div>

          {/* Admin Notes */}
          <div>
            <h3 className="font-bold text-lg mb-3">Admin Notes</h3>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add notes for this order (optional)"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
            />
            {order.adminNotes && (
              <div className="mt-3 p-3 bg-gray-50 rounded">
                <p className="text-sm font-semibold text-gray-600">Previous Notes:</p>
                <p className="text-gray-700">{order.adminNotes}</p>
              </div>
            )}
          </div>

          {/* Timeline */}
          <div>
            <h3 className="font-bold text-lg mb-3">Timeline</h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <span className="text-2xl">📋</span>
                <div>
                  <p className="font-semibold">Order Placed</p>
                  <p className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {order.shippedAt && (
                <div className="flex gap-3">
                  <span className="text-2xl">🚚</span>
                  <div>
                    <p className="font-semibold">Shipped</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.shippedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
              {order.deliveredAt && (
                <div className="flex gap-3">
                  <span className="text-2xl">🏠</span>
                  <div>
                    <p className="font-semibold">Delivered</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.deliveredAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
              {order.completedAt && (
                <div className="flex gap-3">
                  <span className="text-2xl">✅</span>
                  <div>
                    <p className="font-semibold">Completed</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.completedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="border-t p-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
