import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { API_URL } from '../../api'
import { logout } from '../auth/authSlice'
import { fetchPaintings } from '../paintings/paintingsSlice'

async function request(getState, path, { method = 'GET', body, form } = {}) {
  const headers = { Authorization: `Bearer ${getState().auth.token}` }
  if (body) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: form ?? (body ? JSON.stringify(body) : undefined),
  })
  if (response.status === 401 || response.status === 403) throw new Error('Please log in')
  if (response.status === 409)
    throw new Error('This painting has orders and cannot be deleted. Mark it unavailable instead.')
  if (response.status === 400) throw new Error('Please check the details and try again')
  if (!response.ok) throw new Error('Something went wrong')
  return response.status === 204 ? null : response.json()
}

export const fetchAdminOrders = createAsyncThunk('admin/fetchOrders', (_, { getState }) =>
  request(getState, '/admin/orders')
)

export const updateOrderStatus = createAsyncThunk(
  'admin/updateOrderStatus',
  ({ id, status }, { getState }) =>
    request(getState, `/admin/orders/${id}/status`, { method: 'PATCH', body: { status } })
)

export const savePainting = createAsyncThunk(
  'admin/savePainting',
  async ({ id, values, file }, { getState, dispatch }) => {
    const saved = await request(getState, id ? `/paintings/${id}` : '/paintings', {
      method: id ? 'PUT' : 'POST',
      body: values,
    })
    if (file) {
      const form = new FormData()
      form.append('file', file)
      await request(getState, `/admin/paintings/${saved.id}/image`, { method: 'POST', form })
    }
    await dispatch(fetchPaintings())
    return saved
  }
)

export const deletePainting = createAsyncThunk(
  'admin/deletePainting',
  async (id, { getState, dispatch }) => {
    await request(getState, `/paintings/${id}`, { method: 'DELETE' })
    await dispatch(fetchPaintings())
    return id
  }
)

const initialState = { orders: [], ordersStatus: 'idle', saving: false, error: null }

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchAdminOrders.pending, (state) => {
        state.ordersStatus = 'loading'
        state.error = null
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.ordersStatus = 'succeeded'
        state.orders = action.payload
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.ordersStatus = 'failed'
        state.error = action.error.message
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.orders = state.orders.map((o) => (o.id === action.payload.id ? action.payload : o))
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.error = action.error.message
      })
      .addCase(savePainting.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(savePainting.fulfilled, (state) => {
        state.saving = false
      })
      .addCase(savePainting.rejected, (state, action) => {
        state.saving = false
        state.error = action.error.message
      })
      .addCase(deletePainting.pending, (state) => {
        state.error = null
      })
      .addCase(deletePainting.rejected, (state, action) => {
        state.error = action.error.message
      })
  },
})

export default adminSlice.reducer