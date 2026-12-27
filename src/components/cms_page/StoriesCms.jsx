
import { useState } from 'react'
import NavbarCms from './NavbarCms.jsx'

const LEVELS = ['beginner', 'developing', 'advanced']

const POS = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'pronoun',
  'conjunction',
  'phrase'
]

const slugify = (t) =>
  t.toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')

const newQuestion = () => ({
  uid: crypto.randomUUID(),
  question: '',
  options: ['', '', '', ''],
  answerIndex: 0,
  explanation: '',
})

const newWord = () => ({
  uid: crypto.randomUUID(),
  word: '',
  partOfSpeech: 'noun',
  meaningId: ''
})

const emptyForm = {
  title: '',
  slug: '',
  chapter: '',
  level: 'beginner',
  coverUrl: '',
  audioUrl: '',
  minutes: 3,
  published: true,
  content: '',
}

const StoriesCms = () => {
  const [form, setForm] = useState(emptyForm)
  const [vocab, setVocab] = useState([newWord()])
  const [quiz, setQuiz] = useState([])

  const [slugEdited, setSlugEdited] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [coverFile, setCoverFile] = useState(null)

  // Jika cerita sudah tersimpan tetapi kuis gagal,
  // simpan slug agar percobaan berikutnya hanya mengirim kuis.
  const [pendingQuizSlug, setPendingQuizSlug] = useState(null)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((f) => {
      const next = {
        ...f,
        [name]: type === 'checkbox' ? checked : value
      }

      if (name === 'title' && !slugEdited) {
        next.slug = slugify(value)
      }

      return next
    })

    if (name === 'slug') {
      setSlugEdited(true)
    }
  }

  // QUIZ
  const updateQuestion = (uid, field, value) => {
    setQuiz((list) =>
      list.map((q) =>
        q.uid === uid ? { ...q, [field]: value } : q
      )
    )
  }

  const updateOption = (uid, index, value) => {
    setQuiz((list) =>
      list.map((q) =>
        q.uid === uid
          ? {
              ...q,
              options: q.options.map((option, i) =>
                i === index ? value : option
              )
            }
          : q
      )
    )
  }

  const addQuestion = () => {
    setQuiz((list) => [...list, newQuestion()])
  }

  const removeQuestion = (uid) => {
    setQuiz((list) => list.filter((q) => q.uid !== uid))
  }

  // KOSAKATA
  const updateWord = (uid, field, value) => {
    setVocab((list) =>
      list.map((v) =>
        v.uid === uid ? { ...v, [field]: value } : v
      )
    )
  }

  const addWord = () => {
    setVocab((list) => [...list, newWord()])
  }

  const removeWord = (uid) => {
    setVocab((list) =>
      list.length > 1
        ? list.filter((v) => v.uid !== uid)
        : list
    )
  }

  // RESET FORM
  const resetForm = () => {
    setForm(emptyForm)
    setVocab([newWord()])
    setQuiz([])
    setCoverFile(null)
    setSlugEdited(false)
    setPendingQuizSlug(null)
  }

  // SIMPAN CERITA DAN QUIZ
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    setSaving(true)
    setStatus({ type: '', text: '' })

    try {
      // Validasi pertanyaan
      for (const [index, q] of quiz.entries()) {
        if (!q.question.trim()) {
          throw new Error(`Pertanyaan ${index + 1} belum diisi.`)
        }

        if (q.options.some((option) => !option.trim())) {
          throw new Error(
            `Semua pilihan jawaban pertanyaan ${index + 1} harus diisi.`
          )
        }

        if (
          !Number.isInteger(q.answerIndex) ||
          q.answerIndex < 0 ||
          q.answerIndex >= q.options.length
        ) {
          throw new Error(
            `Jawaban benar pertanyaan ${index + 1} belum valid.`
          )
        }
      }

      let slug = pendingQuizSlug

      // LANGKAH 1: SIMPAN CERITA DAN KOSAKATA
      // Lewati jika cerita sebelumnya sudah berhasil dibuat.
      if (!pendingQuizSlug) {
        const body = new FormData()

        body.append('title', form.title.trim())
        body.append('slug', form.slug.trim())
        body.append('chapter', form.chapter)
        body.append('level', form.level)
        body.append('minutes', form.minutes)
        body.append('published', form.published)
        body.append('audioUrl', form.audioUrl.trim())
        body.append('content', form.content)

        body.append(
          'vocab',
          JSON.stringify(
            vocab
              .filter((v) => v.word.trim())
              .map(({ word, partOfSpeech, meaningId }) => ({
                word: word.trim(),
                partOfSpeech,
                meaningId: meaningId.trim()
              }))
          )
        )

        if (coverFile) {
          body.append('images', coverFile)
        }

        const res = await fetch('/api/stories', {
          method: 'POST',
          credentials: 'include',
          body
        })

        const data = await res.json().catch(() => ({}))

        if (!res.ok) {
          throw new Error(
            data.error || `Gagal menyimpan cerita (${res.status})`
          )
        }

        slug = data.slug || form.slug.trim()

        // Tandai bahwa cerita sudah tersimpan.
        // Jika penyimpanan kuis gagal, cerita tidak dibuat ulang.
        setPendingQuizSlug(slug)
      }

      // LANGKAH 2: SIMPAN QUIZ
      if (quiz.length > 0) {
        const quizData = quiz.map((q, index) => ({
          question: q.question.trim(),
          options: q.options.map((option) => option.trim()),
          answerIndex: q.answerIndex,
          explanation: q.explanation.trim(),
          position: index
        }))

        const quizRes = await fetch(
          `/api/quiz/${encodeURIComponent(slug)}`,
          {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              quiz: quizData
            })
          }
        )

        const result = await quizRes.json().catch(() => ({}))

        if (!quizRes.ok) {
          throw new Error(
            result.error ||
            'Cerita tersimpan, tetapi kuis gagal disimpan.'
          )
        }
      }

      // LANGKAH 3: SEMUA BERHASIL
      setStatus({
        type: 'ok',
        text: quiz.length > 0
          ? 'Cerita, kosakata, dan kuis berhasil disimpan!'
          : 'Cerita dan kosakata berhasil disimpan!'
      })

      resetForm()

    } catch (error) {
      console.error(error)

      setStatus({
        type: 'error',
        text: error.message
      })

    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <NavbarCms />

      <div className="wrap">
        <form className="storyForm" onSubmit={handleSubmit}>
          <h2>Tambah Cerita</h2>

          {/* INFORMASI CERITA */}
          <div className="formField">
            <label htmlFor="title">Judul</label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={100}
            />
          </div>

          <div className="formRow">
            <div className="formField">
              <label htmlFor="slug">Slug (alamat URL)</label>
              <input
                id="slug"
                name="slug"
                type="text"
                value={form.slug}
                onChange={handleChange}
                required
                maxLength={120}
              />
            </div>

            <div className="formField">
              <label htmlFor="chapter">Nomor bab</label>
              <input
                id="chapter"
                name="chapter"
                type="number"
                min="1"
                value={form.chapter}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="formRow">
            <div className="formField">
              <label htmlFor="level">Level</label>
              <select
                id="level"
                name="level"
                value={form.level}
                onChange={handleChange}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l[0].toUpperCase() + l.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="formField">
              <label htmlFor="minutes">Durasi baca (menit)</label>
              <input
                id="minutes"
                name="minutes"
                type="number"
                min="1"
                max="60"
                value={form.minutes}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="formField">
            <label htmlFor="coverUrl">Cover</label>
            <input
              type="file"
              id="coverUrl"
              accept="image/*"
              onChange={(e) =>
                setCoverFile(e.target.files[0] ?? null)
              }
            />
          </div>

          <div className="formField">
            <label htmlFor="audioUrl">Audio URL</label>
            <input
              id="audioUrl"
              name="audioUrl"
              type="url"
              placeholder="https://..."
              value={form.audioUrl}
              onChange={handleChange}
            />
          </div>

          <div className="formField">
            <label htmlFor="content">Isi cerita</label>
            <textarea
              id="content"
              name="content"
              rows="10"
              value={form.content}
              onChange={handleChange}
              required
              placeholder="Tandai kata kunci dengan **kata**, contoh: This is my **family**."
            />
          </div>

          {/* KOSAKATA */}
          <fieldset className="vocabBox">
            <legend>Kosakata</legend>

            {vocab.map((v) => (
              <div className="vocabRow" key={v.uid}>
                <input
                  type="text"
                  placeholder="Kata"
                  value={v.word}
                  onChange={(e) =>
                    updateWord(v.uid, 'word', e.target.value)
                  }
                  aria-label="Kata"
                />

                <select
                  value={v.partOfSpeech}
                  onChange={(e) =>
                    updateWord(v.uid, 'partOfSpeech', e.target.value)
                  }
                  aria-label="Jenis kata"
                >
                  {POS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Arti (bahasa Indonesia)"
                  value={v.meaningId}
                  onChange={(e) =>
                    updateWord(v.uid, 'meaningId', e.target.value)
                  }
                  aria-label="Arti"
                />

                <button
                  type="button"
                  className="btnGhost"
                  onClick={() => removeWord(v.uid)}
                  aria-label="Hapus baris"
                >
                  ✕
                </button>
              </div>
            ))}

            <button
              type="button"
              className="btnGhost"
              onClick={addWord}
            >
              + Tambah kata
            </button>
          </fieldset>

          {/* QUIZ */}
          <fieldset className="quizBox">
            <legend>Quiz Cerita</legend>

            {quiz.map((q, questionIndex) => (
              <div className="quizFormCard" key={q.uid}>
                <div className="quizFormHeader">
                  <h3>Pertanyaan {questionIndex + 1}</h3>

                  <button
                    type="button"
                    className="btnGhost"
                    onClick={() => removeQuestion(q.uid)}
                  >
                    ✕ Hapus
                  </button>
                </div>

                <div className="formField">
                  <label>Pertanyaan</label>
                  <textarea
                    rows="2"
                    value={q.question}
                    onChange={(e) =>
                      updateQuestion(q.uid, 'question', e.target.value)
                    }
                    placeholder="Contoh: Where did the rabbit live?"
                    required
                  />
                </div>

                <label>Pilihan jawaban</label>

                <div className="quizFormOptions">
                  {q.options.map((option, optionIndex) => (
                    <div
                      className="quizFormOption"
                      key={optionIndex}
                    >
                      <input
                        type="radio"
                        name={`answer-${q.uid}`}
                        checked={q.answerIndex === optionIndex}
                        onChange={() =>
                          updateQuestion(
                            q.uid,
                            'answerIndex',
                            optionIndex
                          )
                        }
                        aria-label={`Jadikan pilihan ${optionIndex + 1} sebagai jawaban benar`}
                      />

                      <input
                        type="text"
                        value={option}
                        onChange={(e) =>
                          updateOption(
                            q.uid,
                            optionIndex,
                            e.target.value
                          )
                        }
                        placeholder={`Pilihan ${String.fromCharCode(65 + optionIndex)}`}
                        required
                      />
                    </div>
                  ))}
                </div>

                <p className="quizFormHint">
                  Pilih radio button untuk menentukan jawaban yang benar.
                </p>

                <div className="formField">
                  <label>Penjelasan jawaban</label>
                  <textarea
                    rows="3"
                    value={q.explanation}
                    onChange={(e) =>
                      updateQuestion(
                        q.uid,
                        'explanation',
                        e.target.value
                      )
                    }
                    placeholder="Jelaskan mengapa jawaban tersebut benar..."
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              className="btnGhost"
              onClick={addQuestion}
            >
              + Tambah pertanyaan
            </button>
          </fieldset>

          {/* STATUS PUBLIKASI */}
          <label className="formCheck">
            <input
              type="checkbox"
              name="published"
              checked={form.published}
              onChange={handleChange}
            />
            Terbitkan sekarang
          </label>

          {status.text && (
            <p
              role="status"
              className={status.type === 'ok' ? 'msgOk' : 'msgError'}
            >
              {status.text}
            </p>
          )}

          {pendingQuizSlug && (
            <p className="quizFormHint">
              Cerita sudah tersimpan. Jika kuis gagal, tekan tombol simpan
              lagi untuk mencoba menyimpan kuis tanpa membuat cerita baru.
            </p>
          )}

          <button
            type="submit"
            className="btnPrimary"
            disabled={saving}
          >
            {saving ? 'Menyimpan…' : 'Simpan cerita'}
          </button>
        </form>
      </div>
    </>
  )
}

export default StoriesCms
