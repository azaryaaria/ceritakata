import React from "react";
import '../../LandingPage.css'
import { NavLink } from "react-router-dom";

import gambarSD from '../../assets/Gambar SD.jpg';
import gambarSMP from '../../assets/Gambar SMP.jpg';
import gambarSMA from '../../assets/Gambar SMA.jpg';

const levels = [
  { slug: 'beginner', cls: 'l1', image: gambarSD, tag: 'Beginner • SD', title: 'Basic English',
    points: ['Cerita pendek dan sederhana', 'Kosakata sehari-hari', 'Kalimat mudah'] },
  { slug: 'developing', cls: 'l2', image: gambarSMP, tag: 'Intermediate • SMP', title: 'Developing English',
    points: ['Cerita lebih panjang', 'Vocabulary lebih beragam', 'Tenses dan ekspresi'] },
  { slug: 'advanced', cls: 'l3', image: gambarSMA, tag: 'Advanced • SMA/Kuliah', title: 'Advanced English',
    points: ['Cerita kompleks & naratif', 'Idioms dan phrasal verbs', 'Pemahaman makna tersirat'] },
]

const Levels = () => {
  return (
    <>
      <h2 id="level">⭐ Pilih Level Belajarmu</h2>
      <div className="levels">
        {levels.map((l) => (
            <article key={l.cls} className={`level ${l.cls}`}>

                {/* Background Image */}
                <div className="face">
                    <img src={l.image} alt={l.tag} />
                </div>

                {/* Content */}
                <div className="level-content">
                    <span className="tag">{l.tag}</span>
                    <h3>{l.title}</h3>

                    <ul>
                    {l.points.map((p) => (
                        <li key={p}>{p}</li>
                    ))}
                    </ul>
                    <NavLink className="go" to={`/stories/${l.slug}`}>
                      Mulai Sekarang
                    </NavLink>
                </div>

            </article>
        ))}
      </div>
    </>
  )
}

export default Levels