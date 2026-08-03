import { HelmetProvider } from "react-helmet-async"
import { Routes, Route } from "react-router-dom"
import { Navbar } from "./components/layout/navbar"
import { Footer } from "./components/layout/footer"
import Landing from "./pages/Landing"
import GuestCreate from "./pages/GuestCreate"
import GuestSuccess from "./pages/GuestSuccess"
import Invitation from "./pages/Invitation"
import Dashboard from "./pages/Dashboard"
import Login from "./pages/Login"
import SignUp from "./pages/SignUp"

export default function App() {
  return (
    <HelmetProvider>
      <Navbar />
      <main className="pt-16">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/guest" element={<GuestCreate />} />
          <Route path="/guest/:id/edit" element={<GuestCreate />} />
          <Route path="/guest/success" element={<GuestSuccess />} />
          <Route path="/i/:id" element={<Invitation />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
        </Routes>
      </main>
      <Footer />
    </HelmetProvider>
  )
}
