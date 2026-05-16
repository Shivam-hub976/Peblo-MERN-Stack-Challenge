import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard'; // <-- Add this import
import SharedNote from './pages/SharedNote';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} /> {/* <-- Uncomment this */}

        {/* THIS MUST BE ABOVE THE '*' ROUTE */}
        <Route path="/share/:shareId" element={<SharedNote />} />
        
        {/* If user goes to root, send them to dashboard (which will redirect to login if no token) */}
        <Route path="*" element={<Navigate to="/dashboard" />} /> 
      </Routes>
    </Router>
  );
}

export default App;