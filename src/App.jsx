import LandingPage from './components/landing_page/LandingPage.jsx'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Stories from './components/level_page/Stories.jsx'
import ReadPage from './components/read_page/ReadPage.jsx'
import NavbarCms from './components/cms_page/NavbarCms.jsx'
import Dashboard from './components/cms_page/Dashboard.jsx'
import User from './components/cms_page/User.jsx'
import StoriesCms from './components/cms_page/StoriesCms.jsx'
import StoriesList from './components/cms_page/StoriesList.jsx'
import FlashWord from './components/read_page/FlashWord.jsx'
import LoginCms from './components/cms_page/LoginCms.jsx'
import ProtectedRoute from './components/cms_page/ProtectedRoute.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/stories" element={<Navigate to="/stories/beginner" replace />} />
        <Route path="/stories/:level" element={<Stories />} />
        <Route path="/stories/:level/:slug" element={<ReadPage />} />

        <Route path="/admin/login" element={<LoginCms />} />

        <Route element={<ProtectedRoute/>}>
          <Route path="/admin/dashboard" element={<Navigate to="/admin/dashboard/semua" replace />} />
          <Route path="/admin/dashboard/:level" element={<Dashboard />} />
          <Route path="/admin/stories" element={<StoriesCms />} />
          <Route path="/admin/user" element={<User />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App