import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Demos from "./pages/Demos";
import Contact from "./pages/Contact";
import WebsiteDemo from "./pages/WebsiteDemo";

export default function App() {
  return (
    <Routes>
      <Route path="/demos/:type" element={<WebsiteDemo />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/demos" element={<Demos />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/about" element={<About />} />
        <Route path="/why-us" element={<Navigate to="/about#standards" replace />} />
        <Route path="/contact" element={<Contact />} />
        {/* Legacy static URLs */}
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/services.html" element={<Navigate to="/services" replace />} />
        <Route path="/about.html" element={<Navigate to="/about" replace />} />
        <Route path="/why-us.html" element={<Navigate to="/why-us" replace />} />
        <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
