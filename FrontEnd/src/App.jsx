import "./App.css";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import { Header } from "./components/header/Header.jsx";
import { configData } from "./configs/configData.js";

import HomePage from "./pages/home_page/HomePage.jsx";
import LocationPage from "./pages/location_page/Locationpage.jsx";
import GalleryPage from "./pages/gallery_page/GalleryPage.jsx";
import ServicesPage from "./pages/service_page/ServicePage.jsx";
import BookingPage from "./pages/booking_page/BookingPage.jsx";
import AdminPage from "./pages/admin_page/AdminPage.jsx";
import Footer from "./components/footer/Footer.jsx";

function Layout() {
  return (
    <div className="app">
      <Header configData={configData.header} />
      <Outlet />
      {/* <Footer /> */}
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/location", element: <LocationPage /> },
      { path: "/gallery", element: <GalleryPage /> },
      { path: "/services", element: <ServicesPage /> },
      { path: "/booking", element: <BookingPage /> },
      { path: "/admin", element: <AdminPage /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
