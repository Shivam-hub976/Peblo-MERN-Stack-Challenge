import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// This "interceptor" runs right before every single API request
API.interceptors.request.use((req) => {
  // Grab the VIP pass from localStorage
  const token = localStorage.getItem('token');
  
  if (token) {
    // Attach it to the header exactly how our backend Bouncer expects it
    req.headers.authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;