import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-100 flex flex-col">
      {/* Hero Section */}
      <header className="flex flex-col items-center justify-center text-center py-24 px-6 relative overflow-hidden">
        {/* Floating gradient circle for subtle effect */}
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>

        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6 drop-shadow-sm">
          Your <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">AI Study Assistant</span> 📚✨
        </h1>
        <p className="text-gray-700 max-w-2xl mb-8 text-lg md:text-xl leading-relaxed">
          Organize subjects, upload notes, and supercharge your learning with AI-powered tools.
          Designed with a sleek pastel dashboard that keeps you focused & productive.
        </p>
        <Link to="/dashboard">
          <button className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-lg font-medium rounded-2xl shadow-lg hover:scale-105 hover:shadow-xl transition-transform cursor-pointer">
            🚀 Get Started
          </button>
        </Link>
      </header>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 px-8 md:px-20 py-20 bg-white/50">
        <div className="bg-white/90 rounded-2xl shadow-lg p-8 hover:shadow-2xl transition transform hover:-translate-y-1">
          <h3 className="text-2xl font-semibold text-purple-700 mb-3">🤖 Intelligent AI Engine</h3>
          <p className="text-gray-600 text-base leading-relaxed">
            Harness the power of Hugging Face models to instantly summarize long notes and answer complex questions using your own study context.
          </p>
        </div>
        <div className="bg-white/90 rounded-2xl shadow-lg p-8 hover:shadow-2xl transition transform hover:-translate-y-1">
          <h3 className="text-2xl font-semibold text-purple-700 mb-3">⏱️ Productivity Suite</h3>
          <p className="text-gray-600 text-base leading-relaxed">
            Stay consistent with integrated study streaks, a precision focus timer, and a comprehensive task management system designed for students.
          </p>
        </div>
        <div className="bg-white/90 rounded-2xl shadow-lg p-8 hover:shadow-2xl transition transform hover:-translate-y-1">
          <h3 className="text-2xl font-semibold text-purple-700 mb-3">🌐 Cloud Persistence</h3>
          <p className="text-gray-600 text-base leading-relaxed">
            Your notes stay with you. Built on Supabase, your folders and materials are stored securely in the cloud, accessible from any device.
          </p>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="px-6 md:px-20 py-16 text-center">
        <div className="bg-gradient-to-r from-pink-400 to-purple-500 rounded-3xl shadow-xl p-10 md:p-16 text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to level up your studies? 🚀</h2>
          <p className="text-lg md:text-xl mb-6 opacity-90">
            Start organizing smarter, studying faster, and achieving more with your AI assistant.
          </p>
          <Link to="/ai-assistant">
            <button className="px-8 py-3 bg-white text-purple-700 text-lg font-semibold rounded-xl shadow-md hover:opacity-90 transition cursor-pointer">
              ✨ Start with AI Assistant
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 border-t text-gray-500 text-sm">
        © {new Date().getFullYear()} PastelApp — Built with 💜 for students
      </footer>
    </div>
  );
}
