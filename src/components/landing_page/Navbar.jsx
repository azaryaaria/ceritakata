import React from "react"
import '../../LandingPage.css'
import { NavLink, useParams } from "react-router-dom"
import logo from '../../assets/Logo.png'

const navList = {
    home: {
        name: 'home', isi: '🏠 Home', to: '/',
    },
    stories: {
        name: 'stories', isi: '📚 Stories', to: '/stories'
    },
}
const Navbar = () => {

    const {activeMenu} = useParams()

    if(activeMenu === '/'){

    }
    
    return(
        <header>
            <NavLink className="logo" to="/">
                <img className="logoIcon" src={logo} alt="" />
                <span>Cerita<b>Kata</b><small>Learn English Through Stories</small></span>
            </NavLink>
            
            <nav className="navbar" aria-label="Menu utama">
                {Object.values(navList).map((lst) => (
                    <NavLink key={lst.name} to={lst.to} end={lst.to === '/'}>
                        {lst.isi}
                    </NavLink>
                ))}
            </nav>
        </header>
        
    )
}

export default Navbar