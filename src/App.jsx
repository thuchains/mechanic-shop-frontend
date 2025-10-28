import { useState } from 'react'
import './App.css'
import NavBar from './components/NavBar/NavBar'
import HomeView from './views/HomeView/HomeView'
import LoginView from './views/LoginView/LoginView'
import ProfileView from './views/ProfileView/ProfileView'
import RegisterView from './views/RegisterView/RegisterView'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'

function App() {

  return (
    <>
      <BrowserRouter>
          <NavBar/>
          <Routes>
            <Route path='/' element={<HomeView/>} />
            <Route path='/login' element={<LoginView/>} />
            <Route path='/profile' element={<ProtectedRoute><ProfileView/></ProtectedRoute>} />
            <Route path='/register' element={<RegisterView/>} />
          </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
