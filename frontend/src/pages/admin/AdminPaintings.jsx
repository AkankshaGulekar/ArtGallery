import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { imageSrc } from '../../api'
import { deletePainting, savePainting } from '../../features/admin/adminSlice'
import { fetchPaintings } from '../../features/paintings/paintingsSlice'

const EMPTY = { title: '', description: '', price: '', category: 'Originals', available: true }

function rupees(amount) {
  return Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

export default function AdminPaintings() {
  const dispatch = useDispatch()
  const { items } = useSelector((state) => state.paintings)
  const { saving, error } = useSelector((state) => state.admin)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [file, setFile] = useState(null)
  const [fileKey, setFileKey] = useState(0)

  useEffect(() => {
    dispatch(fetchPaintings())
  }, [dispatch])

  function reset() {
    setEditingId(null)
    setForm(EMPTY)
    setFile(null)
    setFileKey((k) => k + 1)
  }

  function startEdit(p) {
    setEditingId(p.id)
    setForm({
      title: p.title,
      description: p.description ?? '',
      price: String(p.price),
      category: p.category ?? 'Originals',
      available: p.available,
    })
    setFile(null)
    setFileKey((k) => k + 1)
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const result = await dispatch(
      savePainting({
        id: editingId,
        values: {
          title: form.title,
          description: form.description,
          price: Number(form.price),
          category: form.category,
          available: form.available,
        },
        file,
      })
    )
    if (savePainting.fulfilled.match(result)) reset()
  }

  async function handleDelete(p) {
    if (window.confirm(`Delete "${p.title}"?`)) {
      await dispatch(deletePainting(p.id))
    }
  }

  return (
    <div>
      <h2>Paintings</h2>
      {error && <p className="error">{error}</p>}

      <table className="admin-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Title</th>
            <th>Category</th>
            <th>Price</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <td>{p.imageUrl ? <img src={imageSrc(p.imageUrl)} alt={p.title} /> : '-'}</td>
              <td>{p.title}</td>
              <td>{p.category}</td>
              <td>{rupees(p.price)}</td>
              <td>{p.available ? 'Available' : 'Sold'}</td>
              <td>
                <button onClick={() => startEdit(p)}>Edit</button>
                <button onClick={() => handleDelete(p)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>{editingId ? 'Edit painting' : 'Add painting'}</h3>
      <form className="admin-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          maxLength={255}
          required
        />
        <textarea
          placeholder="Description (size, material, medium)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          maxLength={2000}
        />
        <input
          type="number"
          placeholder="Price in rupees"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          min="0.01"
          step="0.01"
          required
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          <option value="Originals">Originals</option>
          <option value="Prints">Prints</option>
        </select>
        <label>
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) => setForm({ ...form, available: e.target.checked })}
          />{' '}
          Available for sale
        </label>
        <input
          key={fileKey}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files[0] ?? null)}
        />
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add painting'}
        </button>
        {editingId && (
          <button type="button" onClick={reset}>
            Cancel
          </button>
        )}
      </form>
    </div>
  )
}