// frontend/src/components/Footer.jsx
import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>© {new Date().getFullYear()} Alankar Bedding House. All rights reserved.</p>
        <p className="footer-sub">
          Comfort crafted for your home – mattresses, pillows, curtains, carpets & more.
        </p>
      </div>
    </footer>
  );
}
