import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="gov-footer" role="contentinfo">
      <div className="gov-footer-inner">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="md:col-span-2">
            <h3 className="text-white font-bold mb-2">SolveSphere</h3>
            <p className="text-sm text-gov-gray-400 mb-3">
              Collaborative platform for solving societal challenges through 
              citizen-government-university-industry partnerships.
            </p>
            <p className="text-xs text-gov-gray-500">
              Smart India Hackathon 2024 - Problem Statement 26043 Prototype
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-2 text-sm">Quick Links</h4>
            <ul className="space-y-1 text-sm">
              <li><Link to="/" className="text-gov-gray-400 hover:text-gov-saffron transition">Home</Link></li>
              <li><Link to="/report" className="text-gov-gray-400 hover:text-gov-saffron transition">Report a Problem</Link></li>
              <li><Link to="/challenges" className="text-gov-gray-400 hover:text-gov-saffron transition">Public Challenges</Link></li>
              <li><Link to="/government" className="text-gov-gray-400 hover:text-gov-saffron transition">Government Portal</Link></li>
              <li><Link to="/university" className="text-gov-gray-400 hover:text-gov-saffron transition">University Hub</Link></li>
              <li><Link to="/industry" className="text-gov-gray-400 hover:text-gov-saffron transition">Industry Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-2 text-sm">Resources</h4>
            <ul className="space-y-1 text-sm">
              <li><a href="#" className="text-gov-gray-400 hover:text-gov-saffron transition">API Documentation</a></li>
              <li><a href="#" className="text-gov-gray-400 hover:text-gov-saffron transition">Privacy Policy</a></li>
              <li><a href="#" className="text-gov-gray-400 hover:text-gov-saffron transition">Terms of Service</a></li>
              <li><a href="#" className="text-gov-gray-400 hover:text-gov-saffron transition">Accessibility Statement</a></li>
              <li><a href="#" className="text-gov-gray-400 hover:text-gov-saffron transition">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gov-gray-700 pt-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gov-gray-500">
          <p>&copy; {currentYear} SolveSphere - Government of India Initiative</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gov-saffron transition">Digital India</a>
            <a href="#" className="hover:text-gov-saffron transition">MyGov</a>
            <a href="#" className="hover:text-gov-saffron transition">Data.gov.in</a>
          </div>
        </div>
      </div>
    </footer>
  );
};