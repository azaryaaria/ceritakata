import React from "react";
import '../../LandingPage.css'


const features = [
  { icon: '📖', name: 'Story Library', desc: 'Kumpulan cerita untuk semua level' },
  { icon: '🔍', name: 'Vocabulary Explorer', desc: 'Pelajari arti & makna kata dari cerita' },
  { icon: '💡', name: 'Contextual Meaning', desc: 'Pahami kata dalam konteksnya' },
  { icon: '📝', name: 'Practice Quiz', desc: 'Uji pemahamanmu dengan latihan seru' },
  { icon: '🔖', name: 'My Vocabulary', desc: 'Simpan kata favoritmu' },
  { icon: '📈', name: 'Learning Progress', desc: 'Lihat perkembangan belajarmu' },
]

const Features = () => {
  return (
    <>
      <h2 id="fitur">✨ Fitur Unggulan</h2>
      <div className="feats">
        {features.map((f) => (
          <div key={f.name} className="feat">
            <i>{f.icon}</i><b>{f.name}</b><span>{f.desc}</span>
          </div>
        ))}
      </div>
    </>
  )
}

export default Features