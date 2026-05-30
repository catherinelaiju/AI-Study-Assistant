import { Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AIAssistant from "./components/AIAssistant";
import Notes from "./pages/Notes.jsx";
import SubjectNotes from "./pages/Subject.jsx";

console.log("Supabase URL:", import.meta.env.VITE_SUPABASE_URL);

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 text-gray-800">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full p-4 bg-white/70 backdrop-blur-md shadow-md flex justify-between items-center z-50">
        <h1 className="text-xl font-bold text-purple-700">
          AI Study Assistant
        </h1>

        <div className="flex gap-6">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `font-medium hover:text-purple-600 transition ${
                isActive
                  ? "text-purple-700 border-b-2 border-purple-700 pb-1"
                  : ""
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `font-medium hover:text-purple-600 transition ${
                isActive
                  ? "text-purple-700 border-b-2 border-purple-700 pb-1"
                  : ""
              }`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/notes"
            className={({ isActive }) =>
              `font-medium hover:text-purple-600 transition ${
                isActive
                  ? "text-purple-700 border-b-2 border-purple-700 pb-1"
                  : ""
              }`
            }
          >
            Notes
          </NavLink>
          <NavLink
            to="/ai-assistant"
            className={({ isActive }) =>
              `font-medium hover:text-purple-600 transition ${
                isActive
                  ? "text-purple-700 border-b-2 border-purple-700 pb-1"
                  : ""
              }`
            }
          >
            AI Assistant
          </NavLink>
        </div>
      </nav>

      {/* Page content */}
      <div className="pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notes" element={<SubjectNotes />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
        </Routes>
      </div>
    </div>
  );
}
