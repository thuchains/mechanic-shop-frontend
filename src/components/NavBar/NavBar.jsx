import React from 'react'
import { NavLink } from 'react-router-dom'
import './NavBar.css'

const NavBar = () => {
  return (
    <nav className="navbar">
      <div className="brand">
        <h1>LAP MotorSports</h1>
      </div>
      <ul className="nav-links">
        <li><NavLink to='/' className={({isActive}) => isActive ? 'active' : ''}>Home</NavLink></li>
        <li><NavLink to='/login' className={({isActive}) => isActive ? 'active' : ''}>Login</NavLink></li>
        <li><NavLink to='/register' className={({isActive}) => isActive ? 'active' : ''}>Register</NavLink></li>
        <li><NavLink to='/profile' className={({isActive}) => isActive ? 'active' : ''}>Profile</NavLink></li>
      </ul>
    </nav>
  )
}

export default NavBar