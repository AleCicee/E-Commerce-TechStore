const API_BASE_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:3000/api'
  : 'https://e-commerce-techstore-how2.onrender.com/api';

const BACKEND_BASE_URL = API_BASE_URL.replace(/\/api$/, '');
