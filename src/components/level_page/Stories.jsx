import React from "react";
import Navbar from '../landing_page/Navbar.jsx'
import {useParams, NavLink, Navigate} from 'react-router-dom'
import { useEffect, useState } from 'react'
import StoryCard from './StoriesCard.jsx'
import Footer from "../landing_page/Footer.jsx";
import '../../stories.css'

const levelInfo = {
    beginner: {
        tag: 'Beginner • SD',
        title: 'Basic English',
        desc: 'Cerita pendek dan sederhana dengan kosakata sehari-hari. Cocok untuk memulai membaca bahasa Inggris.',
    },
    developing: {
        tag: 'Developing • SMP',
        title: 'Developing English',
        desc: 'Cerita lebih panjang dengan kosakata lebih beragam.',
    },
    advanced: {
        tag: 'Advanced • SMA/Kuliah',
        title: 'Advanced English',
        desc: 'Narasi kompleks dengan idiom, phrasal verbs, dan makna tersirat.'
    }
}

const Stories = () => {
    const {level} = useParams()
    const info = levelInfo[level]

    const [loading, setLoading] = useState([])
    const [error, setError] = useState([])
    const [data, setData] = useState([])

    useEffect(() => {
    setLoading(true)
    setError(null)
    fetch(`/api/stories?level=${level}`)
        .then((res) => {
        if (!res.ok) throw new Error('Gagal mengambil data, status ' + res.status)
        return res.json()
        })
        .then(setData)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false))
    }, [level])

    if (!info) return <Navigate to="/stories/beginner" replace />

    return(
        <>
            <div className="wrap" data-level={level}>
                <Navbar/>
                <div className="stories_hero">
                    <div className="stories_level_title"><b>{info.tag}</b></div>
                    <h1 className="stories_basic_level">{info.title}</h1>
                    <div className="stories_desc">
                        <p>{info.desc}</p>
                    </div>
                    <div className="level_selection">
                        {Object.keys(levelInfo).map((lv) => (
                            <NavLink key={lv} to={`/stories/${lv}`}>
                                {lv[0].toUpperCase() + lv.slice(1)}
                            </NavLink>
                        ))}
                    </div>
                </div>

                <div className="wrap" data-level={level}>
                    <div className="stories_grid">
                        {loading && <p className="stories_empty">Memuat…</p>}
                        {error && <p className="stories_empty">{error}</p>}
                        {!loading && !error && data.length === 0 && (
                        <p className="stories_empty">Belum ada cerita di level ini.</p>
                        )}
                        {data.map((s) => (
                        <StoryCard key={s.slug} level={level} {...s} />
                        ))}
                    </div>
                </div>
            </div>
            <Footer/>
        </>
    )
}

export default Stories