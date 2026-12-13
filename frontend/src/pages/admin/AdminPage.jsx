import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import AdminOrders from './AdminOrders'
import AdminPaintings from './AdminPaintings'

export default function AdminPage() {
  const user = useSelector((state) => state.auth.user)
  const [tab, setTab] = useState('orders')

  if (!user) {
    return (
      <div>
        <h1>Admin</h1>
        <p>
          Please <Link to="/login">log in</Link>.
        </p>
      </div>
    )
  }

  if (user.role !== 'ADMIN') {
    return (
      <div>
        <h1>Admin</h1>
        <p>You do not have access to this page.</p>
      </div>
    )
  }

  return (
    <div>
      <h1>Admin</h1>
      <div className="tabs">
        <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
          Orders
        </button>
        <button className={tab === 'paintings' ? 'active' : ''} onClick={() => setTab('paintings')}>
          Paintings
        </button>
      </div>
      {tab === 'orders' ? <AdminOrders /> : <AdminPaintings />}
    </div>
  )
}