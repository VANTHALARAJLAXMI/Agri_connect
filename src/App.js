
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Weather from "./pages/weather.jsx";

function Home() {
  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>🌾 AgriConnect</h1>
      <h2>Smart Farmer Assistance</h2>
      <p>Welcome to AgriConnect</p>

      <Link to="/weather">
        🌦️ Weather Information
      </Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/weather" element={<Weather />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
