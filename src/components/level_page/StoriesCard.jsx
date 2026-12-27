import { Link } from 'react-router-dom'
import '../../card.css'

const StoryCard = ({ level, slug, chapter, title, cover_url, minutes, word_count = 0 }) => {
  return (
    <article className="stories_card">
      <div className="stories_card_cover">
        {cover_url ? (
          <img className='coverCard' src={cover_url} alt="" loading="lazy" />
        ) : (
          <span className="stories_card_placeholder" aria-hidden="true">📖</span>
        )}
        {chapter && <span className="stories_card_chapter">Bab {chapter}</span>}
      </div>

      <div className="stories_card_body">
        <h3 className="stories_card_title">{title}</h3>

        <div className="stories_card_meta">
          <span>⏱ {minutes} menit</span>
          <span>📝 {word_count} kata baru</span>
        </div>

        <Link className="stories_card_btn" to={`/stories/${level}/${slug}`}>
          Baca Sekarang →
        </Link>
      </div>
    </article>
  )
}

export default StoryCard