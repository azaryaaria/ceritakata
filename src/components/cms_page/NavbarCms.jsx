    import { NavLink } from 'react-router-dom'
    import '../../cms.css'
    import logo from "../../assets/Logo.png"

    const navbarCmsMenu = {
        home:{
            id: 1,
            name: "Home",
            to: "/"
        },
        dashboard: {
            id: 2,
            name: "Dashboard",
            to: "/admin/dashboard"
        },
        stories: {
            id: 3,
            name: "Stories",
            to: "/admin/stories"
        },
        user: {
            id: 4,
            name: "User",
            to: "/admin/user"
        }
    }

    const NavbarCms = () =>{
        return(
            <>
                <div>
                    <div className="navbarCmsContainer wrap">
                        {Object.values(navbarCmsMenu).map((x) => (
                            <NavLink key={x.id} to={x.to}>{x.name}</NavLink>
                        ))}
                    </div>
                </div>
            </>
        )
    }

    export default NavbarCms