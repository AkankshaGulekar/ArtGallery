import { Link } from 'react-router-dom'
import { imageSrc } from '../api'

export default function PaintingCard({ painting }) {
  const { id, title, price, category, imageUrl, available } = painting
  const src = imageSrc(imageUrl)

  return (
    <Link to={`/paintings/${id}`} className="painting-card">
      {src ? <img src={src} alt={title} /> : <div className="no-image">No image</div>}
      <h3>{title}</h3>
      <p>{category}</p>
      <p>
        {Number(price).toLocaleString('en-IN', {
          style: 'currency',
          currency: 'INR',
        })}
      </p>
      {!available && <p>Sold</p>}
    </Link>
  )
}