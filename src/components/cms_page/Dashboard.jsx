import { useEffect, useState } from "react"
import NavbarCms from "./NavbarCms"
import '../../cms.css'
import { NavLink, useParams } from "react-router-dom"
import StoriesList from "./StoriesList.jsx"


const filterLevel = {
    semua: {
        id: 1,
        nama: "All Stories"
    },
    beginner: {
        id: 2,
        nama: "Beginner"
    },
    developing: {
        id: 3,
        nama: "Developing"
    },
    advanced: {
        id: 4,
        nama: "Advanced"
    }
}

const storiesData = {
    beginner: {
        level: "beginner"
    },
    developing: {
        level: "developing"

    },
    advanced: { 
        level: "advanced"

    }
}

const Dashboard = () => {
    const {level = 'semua'} = useParams()
    const [jml, setJml] = useState(0)
    const [data, setData] = useState([])

    const hapus = async (slug) => {
        if (!window.confirm('Hapus cerita ini? Kosakatanya ikut terhapus.')) return

        try {
            const res = await fetch(`/api/delete_story/${slug}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Gagal menghapus, status ' + res.status)

            setData((daftar) => daftar.filter((s) => s.slug !== slug))   // buang dari layar
            setJml((n) => n - 1)                                          // kurangi total
        } catch (e) {
            console.error(e)
            alert(e.message)
        }
        }

    useEffect(() => {
        fetch('/api/stories_list')
        .then((res) => res.json())
        .then((data) => (setData(data)))
        .catch((e) => console.error(e))
    }, [])

    const tampil = level === 'semua' ? data: data.filter((s) => s.level === level)

    useEffect(() => {
        fetch('/api/total_cerita')
        .then((r) => r.json())
        .then((data) => (setJml(data.count)))
        .catch((e) => console.error(e))
    }, [])

    return(
        <>
            <NavbarCms></NavbarCms>
            <div className="wrap">
                <div className="totalStories">
                    <h3>Total Stories</h3>
                    <h1>{jml}</h1>
                </div>
                <div className="manageStories">
                    <header>
                        <div className="judulHeader">
                            <h2>Manage Stories</h2>
                            <ul className="filterLevel">
                                {Object.keys(filterLevel).map((x) => (
                                    <NavLink key={x} to={`/admin/dashboard/${x}`}>
                                        {x.charAt(0).toUpperCase() + x.slice(1)}
                                    </NavLink>
                                ))}
                            </ul>
                        </div>
                        <NavLink to="/admin/stories">
                            <div className="addStory">
                                <p>+ Add Story</p>
                            </div>
                        </NavLink>
                    </header>
                    <div className="list">
                        {tampil.map((x) => (
                            <StoriesList key={x.id} title={x.title} level={x.level} status={x.published ? 'Published' : 'Draft'} onDelete={() => hapus(x.slug)} content={x.content.slice(0, 50) + "..."}></StoriesList>
                        ))}
                    
                    </div>
                </div>
            </div>
        </>
    )
}

export default Dashboard