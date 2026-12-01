import React, { useEffect } from 'react'
import App from './App'
import Services from './Service'
import { AboutMe } from './AboutMe'

const MainPages = () => {

  useEffect(() => {
  fetch("https://portfolio-7h6t.vercel.app/track", {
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