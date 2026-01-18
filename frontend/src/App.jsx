import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import {BrowserRouter as Router, Route, Routes} from 'react-router-dom';
import Home from './pages/public/Home';
import Dashboard from './pages/protected/trainer/dashboard/Dashboard'
import Sidebar from './pages/protected/trainer/components/Sidebar';
import Course from './pages/protected/trainer/courses/Courses';
import CoursesList from './pages/protected/trainer/courses/CoursesList';
import Client from './pages/protected/trainer/clients/Client';
import ClientTrackPage from './pages/protected/trainer/clients/ClientTrackPage';
import Chat from './pages/protected/user/Chat';
import Page from './pages/protected/user/Page';
import MessagePage from './pages/protected/trainer/messages/MessagePage';
import Register from './pages/public/Register';
import RegisterTrainer from './pages/public/RegisterTrainer';
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register-trainer" element={<RegisterTrainer />} />
          {/* <Route path="/about" element={<About />} /> */}

          <Route path="/trainer" element={<Sidebar />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="courses" element={<CoursesList/>} />
            <Route path="courses/:courseId" element={<Course/>} />
            <Route path="clients" element={<Client/>} />
            <Route path="messages" element={<MessagePage/>} />
            <Route path="clients/:clientId/track" element={<ClientTrackPage/>} />
          </Route>

          <Route path='/user' element={<Page/>}>
            <Route path="chat" element={<Chat />} />
          
          </Route>
          
        </Routes>
      </Router>
    </>
  )
}


export default App
