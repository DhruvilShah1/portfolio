import React, { useEffect } from 'react'
import App from './App'
import Services from './Service'
import { AboutMe } from './AboutMe'

const MainPages = () => {

  useEffect(() => {
  fetch(`${import.meta.env.VITE_BACKEND_URL}/api/track`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      page: window.location.pathname
    })
  });
}, []);

  return (
    <div>
          <App/>
      <Services/>
      <AboutMe/>
    </div>
  )
}

export default MainPages