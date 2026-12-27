import { useState } from 'react'
import NavbarCms from './NavbarCms.jsx'

const LEVELS = ['beginner', 'developing', 'advanced']
const POS = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'phrase']

const slugify = (t) =>
  t.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')

const newWord = () => ({ uid: crypto.randomUUID(), word: '', partOfSpeech: 'noun', meaningId: '' })

const emptyForm = {
  title: '', slug: '', chapter: '', level: 'beginner',
  coverUrl: '', audioUrl: '', minutes: 3, published: true, content: '',
}

const StoriesCms = () => {
  const [form, setForm] = useState(emptyForm)
  const [vocab, setVocab] = useState([newWord()])
  const [slugEdited, setSlugEdited] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [coverFile, setCoverFile] = useState(null)

  // satu fungsi untuk semua input biasa, dibedakan lewat atribut name
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => {
      const next = { ...f, [name]: type === 'checkbox' ? checked : value }
      if (name === 'title' && !slugEdited) next.slug = slugify(value)   // slug otomatis dari judul
      return next
    })
    if (name === 'slug') setSlugEdited(true)                             // kalau diketik manual, berhenti otomatis
  }

  const updateWord = (uid, field, value) =>
    setVocab((list) => list.map((v) => (v.uid === uid ? { ...v, [field]: value } : v)))

  const addWord = () => setVocab((list) => [...list, newWord()])

  const removeWord = (uid) =>
    setVocab((list) => (list.length > 1 ? list.filter((v) => v.uid !== uid) : list))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus({ type: '', text: '' })

    try {
      const body = new FormData()
      body.append('title', form.title.trim())
      body.append('slug', form.slug.trim())
      body.append('chapter', form.chapter)
      body.append('level', form.level)
      body.append('minutes', form.minutes)
      body.append('published', form.published)
      body.append('audioUrl', form.audioUrl.trim())
      body.append('content', form.content)
      body.append('vocab', JSON.stringify(
        vocab
          .filter((v) => v.word.trim())
          .map(({ word, partOfSpeech, meaningId }) => ({
            word: word.trim(), partOfSpeech, meaningId: meaningId.trim(),
          }))
      ))
      if (coverFile) body.append('images', coverFile)

      const res = await fetch('/api/stories', { method: 'POST', body })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan, status ' + res.status)

      setStatus({ type: 'ok', text: `Cerita "${data.title}" berhasil disimpan.` })
      setForm(emptyForm)
      setVocab([newWord()])
      setSlugEdited(false)
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  function boldTeks() {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const teksDipilih = range.toString();
    if (!teksDipilih) return;

    const strong = document.createElement("strong");
    strong.textContent = teksDipilih;

    range.deleteContents();
    range.insertNode(strong);

    // Bersihkan seleksi setelah diubah
    selection.removeAllRanges();
  }
  console.log(coverFile)
  return (
    <>
      <NavbarCms />
      <div className="wrap">
        <form className="storyForm" onSubmit={handleSubmit}>
          <h2>Tambah Cerita</h2>

          <div className="formField">
            <label htmlFor="title">Judul</label>
            <input id="title" name="title" type="text" value={form.title} onChange={handleChange} required maxLength={100} />
          </div>

          <div className="formRow">
            <div className="formField">
              <label htmlFor="slug">Slug (alamat URL)</label>
              <input id="slug" name="slug" type="text" value={form.slug} onChange={handleChange} required maxLength={120} />
            </div>
            <div className="formField">
              <label htmlFor="chapter">Nomor bab</label>
              <input id="chapter" name="chapter" type="number" min="1" value={form.chapter} onChange={handleChange} />
            </div>
          </div>

          <div className="formRow">
            <div className="formField">
              <label htmlFor="level">Level</label>
              <select id="level" name="level" value={form.level} onChange={handleChange}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{l[0].toUpperCase() + l.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="formField">
              <label htmlFor="minutes">Durasi baca (menit)</label>
              <input id="minutes" name="minutes" type="number" min="1" max="60" value={form.minutes} onChange={handleChange} required />
            </div>
          </div>

          <div className="formField">
            <label htmlFor="coverUrl">Cover URL</label>
            {/* <input id="coverUrl" name="coverUrl" type="url" placeholder="https://..." value={form.coverUrl} onChange={handleChange} /> */}
            <input type="file" id="coverUrl" onChange={(e) => setCoverFile(e.target.files[0] ?? null)} />
          </div>

          <div className="formField">
            <label htmlFor="audioUrl">Audio URL</label>
            <input id="audioUrl" name="audioUrl" type="url" placeholder="https://..." value={form.audioUrl} onChange={handleChange} />
          </div>

          <div className="formField">
            <label htmlFor="content">Isi cerita</label>
            <textarea id="content" name="content" rows="10" value={form.content} onChange={handleChange} required
              placeholder="Tandai kata kunci dengan **kata**, contoh: This is my **family**." />
          </div>

          <fieldset className="vocabBox">
            <legend>Kosakata</legend>

            {vocab.map((v) => (
              <div className="vocabRow" key={v.uid}>
                <input type="text" placeholder="Kata" value={v.word}
                  onChange={(e) => updateWord(v.uid, 'word', e.target.value)} aria-label="Kata" />
                <select value={v.partOfSpeech}
                  onChange={(e) => updateWord(v.uid, 'partOfSpeech', e.target.value)} aria-label="Jenis kata">
                  {POS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <input type="text" placeholder="Arti (bahasa Indonesia)" value={v.meaningId}
                  onChange={(e) => updateWord(v.uid, 'meaningId', e.target.value)} aria-label="Arti" />
                <button type="button" className="btnGhost" onClick={() => removeWord(v.uid)} aria-label="Hapus baris">✕</button>
              </div>
            ))}

            <button type="button" className="btnGhost" onClick={addWord}>+ Tambah kata</button>
          </fieldset>

          <label className="formCheck">
            <input type="checkbox" name="published" checked={form.published} onChange={handleChange} />
            Terbitkan sekarang
          </label>

          {status.text && (
            <p role="status" className={status.type === 'ok' ? 'msgOk' : 'msgError'}>{status.text}</p>
          )}

          <button type="submit" className="btnPrimary" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan cerita'}
          </button>
        </form>
      </div>
    </>
  )
}

export default StoriesCms