import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
} from '@reduxjs/toolkit'
import { logout } from '../auth/authSlice'

const ORDERS_URL = 'http://localhost:8080/api/orders'
const PAYMENTS_URL = 'http://localhost:8080/api/payments'

function authHeaders(getState, json = false) {
  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${getState().auth.token}`,
  }
}

export const placeOrder = createAsyncThunk(
  'orders/place',
  async (details, { getState, rejectWithValue }) => {
    const response = await fetch(ORDERS_URL, {
      method: 'POST',
      headers: authHeaders(getState, true),
      body: JSON.stringify(details),
    })
    if (response.status === 400)
      return rejectWithValue(
        'Check your address, postal code and phone (with country code, like +14155552671), and that your cart is not empty'
      )
    if (response.status === 409)
      return rejectWithValue('A painting in your cart was just sold. Remove it and try again')
    if (!response.ok) return rejectWithValue('Could not place the order')
    return response.json()
  }
)

export const startPayment = createAsyncThunk(
  'orders/startPayment',
  async (orderId, { getState, rejectWithValue }) => {
    const response = await fetch(`${PAYMENTS_URL}/${orderId}/start`, {
      method: 'POST',
      headers: authHeaders(getState),
    })
    if (response.status === 409)
      return rejectWithValue('A painting in your order was just sold. Remove it from your cart and try again')
    if (response.status === 503)
      return rejectWithValue('Payment for this country is not available yet')
    if (!response.ok) return rejectWithValue('Could not start the payment')
    return response.json()
  }
)

export const confirmPayment = createAsyncThunk(
  'orders/confirmPayment',
  async ({ orderId, data }, { getState, rejectWithValue }) => {
    const response = await fetch(`${PAYMENTS_URL}/${orderId}/confirm`, {
      method: 'POST',
      headers: authHeaders(getState, true),
      body: JSON.stringify(data),
    })
    if (response.status === 409)
      return rejectWithValue(
        `Payment received, but a painting was just sold to someone else. Please contact us about order #${orderId}`
      )
    if (!response.ok)
      return rejectWithValue(
        `We could not verify your payment. If money was taken, please contact us about order #${orderId}`
      )
    return response.json()
  }
)

export const fetchOrders = createAsyncThunk('orders/fetch', async (_, { getState }) => {
  const response = await fetch(ORDERS_URL, { headers: authHeaders(getState) })
  if (!response.ok) throw new Error('Could not load your orders')
  return response.json()
})

const paymentActions = [placeOrder, startPayment, confirmPayment]

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { items: [], lastOrder: null, status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(logout, (state) => {
        state.items = []
        state.lastOrder = null
        state.status = 'idle'
        state.error = null
      })
      .addCase(confirmPayment.fulfilled, (state, action) => {
        state.lastOrder = action.payload
      })
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addMatcher(isPending(...paymentActions), (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addMatcher(isFulfilled(...paymentActions), (state) => {
        state.status = 'succeeded'
      })
      .addMatcher(isRejected(...paymentActions), (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not reach the server'
      })
  },
})

export default ordersSlice.reducer