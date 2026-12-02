import React from 'react'
import Layout from './Layout'
import { Route, Routes } from 'react-router-dom'
import MainPages from './MainPages'
import Project from './Project'
import Experience from './Experience'
import Services from './Services'
import Contact from './Contact'
import AISettings from './AISettings'
import Certifications from './Certifications'
import ProtectedRoute from './components/ProtectedRoute'
import VisitorTracker from './Admin/VisitorTracker'
import Login from './Admin/login'

const Router = () => {
  return (
        <Routes>
                  <Route  element={<Layout />} >

                  <Route path="/" element={<MainPages />} />
                  <Route path="/about" element={<Experience />} />
                  <Route path="/services" element={<Services />} />
                <Route path="/portfolio" element={<Project />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/certifications" element={<Certifications />} />



                  </Route>

                <Route path="/login" element={<Login />} />

                     <Route element={<ProtectedRoute />}>
                    <Route
                        path="/visitor"
                        element={<VisitorTracker />} />
                </Route>

                  {/* <Route path="/settings" element={<VisitorTracker />} /> */}

</Routes>
  )
}

export default Router
