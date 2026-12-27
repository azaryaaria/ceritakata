import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Navbar from '../landing_page/Navbar'
import Footer from "../landing_page/Footer.jsx";
import FlashWord from './FlashWord.jsx';
import BoldText from '../cms_page/BoldText.jsx';
import '../../stories.css'
import Quiz from './Quiz.jsx';

const ReadPage = () => {
  const { slug } = useParams()

  const [kata, setKata] = useState([])
  const [cerita, setCerita] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`/api/isi_cerita/${slug}`)
    .then((res) => res.json())
    .then((data) => setKata(data.vocab))
  }, [slug])

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetch(`/api/isi_cerita/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Cerita tidak ditemukan')
        return res.json()
      })
      .then(setCerita)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <p>Memuat…</p>
  if (error) return <p>{error}</p>
  return (
    <>
        <div className="wrap">
            <Navbar></Navbar>
            <h1>{cerita.title}</h1>
            <div className="kataContainer">
              <FlashWord slug={slug}></FlashWord>
            </div>
            <p style={{ whiteSpace: 'pre-line' }}><BoldText text={cerita.content} vocab={cerita.vocab} /></p>
            <Quiz></Quiz>
        </div>
    </>
  )
}

export default ReadPage