import React from "react";

function Footer() {
  return (
    <footer className="bg-white/70 backdrop-blur-md shadow-inner mt-8">
      <div className="container mx-auto text-center py-4 text-gray-600 text-sm">
        🌸 Made with 💜 by Cathy · {new Date().getFullYear()}
      </div>
    </footer>
  );
}

export default Footer;
