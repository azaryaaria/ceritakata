import React from "react";
import Navbar from "./Navbar.jsx";
import Hero from "./Hero.jsx"
import Level from "./Level.jsx"
import Features from "./Features.jsx"
import Demo from "./Demo.jsx"
import Footer from "./Footer.jsx"

const LandingPage = () => {
    return(
        <>
            <div className="wrap">
                <Navbar/>
                <Hero/>
                <Level/>
                <Features/>
                <Demo/>
            </div>
            <Footer/>
        </>
    )
        
}

export default LandingPage