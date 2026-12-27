import { useEffect, useState } from "react"
import '../../read.css'

const FlashWord = ({ slug }) => {
  const [word, setWord] = useState([])

  useEffect(() => {
    fetch(`/api/isi_cerita/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Cerita tidak ditemukan')
        return res.json()
      })
      .then((data) => setWord(data.vocab ?? []))
      .catch((e) => console.error(e))
  }, [slug])

  if (word.length === 0) return null      // belum ada kosakata, tidak ada yang ditampilkan

  return (
    <section className="word-container">
      {word.map((x) => (
        <div className="word-card" key={x.word + x.part_of_speech}>
          <h3>{x.word}</h3>
          <span className="word-pos">{x.part_of_speech}</span>
          <p>{x.meaning_id}</p>
        </div>
      ))}
    </section>
  )
}

export default FlashWord