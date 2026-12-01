import { SITE } from '../siteInfo'

export default function CustomOrdersPage() {
  const subject = encodeURIComponent('Custom painting request')
  const body = encodeURIComponent(
    'Hello,\n\nI would like to commission a painting.\n\nSize:\nIdea / reference:\nDeadline:\nMy country:\n'
  )

  return (
    <div className="info-page">
      <h1>Custom orders</h1>
      <p>
        Made for you: tell {SITE.artist} about the painting you have in mind, and she will reply
        with ideas, a price and a timeline.
      </p>
      <p>
        <a
          className="button"
          href={`mailto:${SITE.email}?subject=${subject}&body=${body}`}
        >
          Email your idea
        </a>
      </p>
    </div>
  )
}