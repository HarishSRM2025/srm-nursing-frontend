import AchievementsPage from './Pages/AchievementsPage'
import './Styles/style.css'
import './Styles/header.css'
import Home from './Pages/Home'
import TopBar from './Components/Common/TopBar'
import Navbar from './Components/Common/Navbar'
import { Footer } from './Components/Common/Footer'
import CodeOfConduct_Responsive from './Pages/CodeOfConduct'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import FacilitiesPage from './Pages/FacilitiesPage'
import AssociationsPage from './Pages/AssociationsPage'
import PlacementPage from './Pages/PlacementPage'
import AcademicsPage from './Pages/AcademicsPage'
import ResearchPage from './Pages/ResearchPage'
import ClubDetailsPage from './Pages/ClubDetailsPage'
import DepartmentsPage from './Pages/DepartmentsPage'
import GreenCampusPage from './Pages/GreenCampusPage'
import ContactPage from './Pages/ContactPage'
import EventsPage from './Pages/EventsPage'
import EventCalendarPage from './Pages/EventCalendarPage'
import CNEPage from './Pages/CNEPage'
import EventDetailPage from './Pages/EventDetailPage'
import ClubsPage from './Pages/ClubsPage'
import LeadershipPage from './Pages/LeadershipPage'
import Chatbot from './Components/Common/Chatbot'

function App() {

  return(
    <>
    <BrowserRouter>
      <TopBar/>
      <Navbar/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/student-achievements" element={<AchievementsPage key="student" type="student" />} />
        <Route path="/faculty-achievements" element={<AchievementsPage key="faculty" type="faculty" />} />
        <Route path="/events" element={<EventsPage/>} />
        <Route path="/event-calendar" element={<EventCalendarPage/>} />
        <Route path="/leadership" element={<LeadershipPage/>} />
        <Route path="/cne" element={<CNEPage/>} />
        <Route path="/events/:id" element={<EventDetailPage/>} />
        <Route path="/code-of-conduct" element={<CodeOfConduct_Responsive />} />
        <Route path="/associations" element={<AssociationsPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/placements" element={<PlacementPage/>} /> 
        <Route path="/academics" element={<AcademicsPage/>} />
        <Route path="/departments" element={<DepartmentsPage/>} />
        <Route path="/research" element={<ResearchPage/>} />
        <Route path="/clubs/:slug" element={<ClubDetailsPage/>} />
        <Route path="/green-campus" element={<GreenCampusPage/>} />
        <Route path="/contact" element={<ContactPage/>} />
        <Route path="/clubs" element={<ClubsPage/>} />
      </Routes>
      <Footer/>
      {/* <Chatbot/> */}
    </BrowserRouter>
    </>
  )
}

export default App
