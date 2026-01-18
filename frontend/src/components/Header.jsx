import React from 'react'
import { Link } from 'react-router-dom'

const Header = () => {
  const navBarItems = [
    { name: "Home", link: "/" },
    { name: "Courses", link: "/courses" },
    { name: "Product", link: "/product" },
    { name: "About Us", link: "/about" }
  ];

  return (
    <header className="w-full bg-white shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        
        {/* LEFT — NAV LINKS */}
        <nav>
          <ul className="flex gap-10 items-center">
            {navBarItems.map((item, index) => (
              <li key={index}>
                <Link 
                  to={item.link}
                  className="text-gray-700 font-medium hover:text-[#F7C707] transition-colors duration-200"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* CENTER — LOGO / TITLE */}
        <div>
          <h2 className="text-2xl font-extrabold tracking-wide text-gray-900">
            GYM <span className="text-[#F7C707]">FITNESS</span>
          </h2>
        </div>

        {/* RIGHT — AUTH BUTTONS */}
        <div className="flex gap-4">
          <button className="bg-[#F7C707] cursor-pointer text-gray-900 font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-yellow-400 hover:shadow-lg transition-all duration-200">
            Sign Up
          </button>

          <button className="bg-white text-gray-900 cursor-pointer font-semibold px-4 py-2 rounded-lg border border-gray-300 shadow-md hover:bg-gray-100 hover:shadow-lg transition-all duration-200">
            Sign In
          </button>
        </div>

      </div>
    </header>
  );
};

export default Header;
