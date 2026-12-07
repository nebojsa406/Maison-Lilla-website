import "./Header.css";

import { Link } from "react-router-dom";

export function Header() {
  return (
    <header className="header">
      <Link className="left" to="/">
        <img src="" />
      </Link>

      <div className="mid">
        <Link className="link" to="/location">
          Location
        </Link>
        <Link className="link" to="/gallery">
          Gallery
        </Link>
        <Link className="link" to="/services">
          Services
        </Link>
      </div>

      <Link className="booking" to="/booking">
        Booking
      </Link>
    </header>
  );
}
