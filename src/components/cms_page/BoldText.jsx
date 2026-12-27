import { useMemo } from 'react'

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const BoldText = ({ text, vocab = [] }) => {
  const pattern = useMemo(() => {
    const terms = vocab
      .map((v) => v.word.trim().replace(/^to\s+/i, ''))   // "To live" → "live"
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)                 // frasa panjang dicoba lebih dulu
      .map(escapeRegex)

    if (terms.length === 0) return null
    // satu grup penangkap saja, supaya hasil split berselang-seling: teks, kata, teks, kata...
    return new RegExp(`\\b((?:${terms.join('|')})(?:s|es|d|ed|ing)?)\\b`, 'gi')
  }, [vocab])

  const clean = text.replaceAll('**', '')                  // buang penanda manual lama
  if (!pattern) return clean

  return clean.split(pattern).map((part, i) =>
    i % 2 === 1 ? <b key={i} className="vocabHit">{part}</b> : part
  )
}

export default BoldText