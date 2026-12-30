import { useEffect, useState } from "react"
import '../../read.css'

const speak = (text) => {
  if (!text) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
};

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
          <div className="eng-voice">
            <h3>{x.word}</h3>
            {x.meaning_id && (
              <>
                <button
                  type="button"
                  className="spk"
                  aria-label={`Dengarkan: ${x.word}`}
                  onClick={() => speak(x.word)}
                >
                  🔊
                </button>
                <br />
              </>
            )}
          </div>
          <span className="word-pos">{x.part_of_speech}</span>
          <p>{x.meaning_id}</p>
        </div>
      ))}
    </section>
  )
}

export default FlashWord