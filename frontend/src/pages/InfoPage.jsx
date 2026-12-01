import { PAGES } from '../content/pages'

export default function InfoPage({ slug }) {
  const page = PAGES[slug]
  if (!page) return <p>Page not found.</p>

  return (
    <div className="info-page">
      <h1>{page.title}</h1>
      {page.sections.map((section, index) => (
        <div key={index}>
          {section.heading && <h3>{section.heading}</h3>}
          <p>
            {section.href ? (
              <a href={section.href} target="_blank" rel="noreferrer">
                {section.text}
              </a>
            ) : (
              section.text
            )}
          </p>
        </div>
      ))}
    </div>
  )
}