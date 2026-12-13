import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAdminOrders, updateOrderStatus } from '../../features/admin/adminSlice'

const NEXT = { PLACED: 'SHIPPED', SHIPPED: 'DELIVERED' }

function rupees(amount) {
  return Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

export default function AdminOrders() {
  const dispatch = useDispatch()
  const { orders, ordersStatus, error } = useSelector((state) => state.admin)

  useEffect(() => {
    dispatch(fetchAdminOrders())
  }, [dispatch])

  return (
    <div>
      <h2>Orders</h2>
      {error && <p className="error">{error}</p>}
      {ordersStatus === 'succeeded' && orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((order) => (
        <div key={order.id} className="order-card">
          <div className="order-head">
            <strong>Order #{order.id}</strong>
            <span>{new Date(order.createdAt).toLocaleString('en-IN')}</span>
            <span className="order-status">{order.status}</span>
          </div>
          <p>
            {order.customerName} ({order.customerEmail}), phone {order.phone}
          </p>
          {order.items.map((item) => (
            <div key={item.paintingId} className="order-line">
              <span>{item.title}</span>
              <span>
                {item.quantity} × {rupees(item.price)}
              </span>
            </div>
          ))}
          <p>
            Ship to: {order.addressLine}, {order.city}
            {order.state ? `, ${order.state}` : ''} {order.postalCode}, {order.country}
          </p>
          <p>
            Paid by {order.paymentType}, reference {order.paymentReference}
          </p>
          <strong>Total: {rupees(order.total)}</strong>
          {NEXT[order.status] && (
            <p>
              <button
                className="add-button"
                onClick={() =>
                  dispatch(updateOrderStatus({ id: order.id, status: NEXT[order.status] }))
                }
              >
                Mark as {NEXT[order.status].toLowerCase()}
              </button>
            </p>
          )}
        </div>
      ))}
    </div>
  )
}