import React from "react";

function Navbar() {
  return (
    <nav className="bg-white/70 backdrop-blur-md shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center px-4 py-3">
        {/* Logo / Brand */}
        <h1 className="text-2xl font-bold text-indigo-600">AI Study Assistant</h1>

        {/* Nav links (you can add routing later) */}
        <div className="space-x-4">
          <button className="text-gray-700 hover:text-indigo-600">Home</button>
          <button className="text-gray-700 hover:text-indigo-600">Dashboard</button>
          <button className="text-gray-700 hover:text-indigo-600">Notes</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
