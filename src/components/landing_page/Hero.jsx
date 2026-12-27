import React from "react";
import '../../LandingPage.css'
import heroImage from '../../assets/hero_image.png'

const Hero = () => {
    return(
        <section className="hero">
            <div>
                <h1>Every Story<br/><span>Has Words to Discover.</span></h1>
                <p>Belajar bahasa Inggris dengan cara yang seru: membaca cerita dan menemukan kosakata baru dalam konteksnya!</p>
                <a className="btn" href="#level">Mulai Belajar →</a>
            </div>
            <img src={heroImage} alt='TST' />
        </section>
    )
}

export default Hero