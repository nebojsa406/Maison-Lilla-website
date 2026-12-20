import "./App.css";
import { useEffect, useRef } from "react";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import { Header } from "./components/header/Header.jsx";
import { toast, ToastContainer } from "react-toastify";
import { useDataStore } from "./store/useDataStore.js";

import HomePage from "./pages/home_page/HomePage.jsx";
import LocationPage from "./pages/location_page/LocationPage.jsx";
import GalleryPage from "./pages/gallery_page/GalleryPage.jsx";
import ServicesPage from "./pages/service_page/ServicePage.jsx";
import BookingPage from "./pages/booking_page/BookingPage.jsx";
import AdminPage from "./pages/admin_page/AdminPage.jsx";
import Footer from "./components/footer/Footer.jsx";

function Layout() {
  const info = useDataStore((state) => state.info);
  const infoLoading = useDataStore((state) => state.infoLoading);
  const infoError = useDataStore((state) => state.infoError);
  const services = useDataStore((state) => state.services);
  const servicesLoading = useDataStore((state) => state.servicesLoading);
  const servicesError = useDataStore((state) => state.servicesError);
  const locations = useDataStore((state) => state.locations);
  const locationsLoading = useDataStore((state) => state.locationsLoading);
  const locationsError = useDataStore((state) => state.locationsError);
  const fetchInfo = useDataStore((state) => state.fetchInfo);
  const fetchServices = useDataStore((state) => state.fetchServices);
  const fetchLocations = useDataStore((state) => state.fetchLocations);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const clientDataLoadStarted = useRef(false);

  useEffect(() => {
    if (clientDataLoadStarted.current) return;
    clientDataLoadStarted.current = true;

    refreshSession().catch((error) => {
      toast.error(error.message || "Failed to restore session");
    });

    const requests = [
      ["business information", fetchInfo()],
      ["services", fetchServices()],
      ["locations", fetchLocations()],
    ];

    void Promise.allSettled(requests.map(([, request]) => request)).then(
      (results) => {
        results.forEach((result, index) => {
          if (result.status === "rejected") {
            const [label] = requests[index];
            toast.error(
              `Failed to load ${label}: ${result.reason?.message || "Unknown error"}`,
            );
          }
        });
      },
    );
  }, [fetchInfo, fetchServices, fetchLocations, refreshSession]);

  const clientData = {
    info,
    infoLoading,
    infoError,
    services,
    servicesLoading,
    servicesError,
    locations,
    locationsLoading,
    locationsError,
  };

  return (
    <div className="app">
      <Header />
      <Outlet context={clientData} />
      <ToastContainer />
      <Footer />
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
