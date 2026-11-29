import axios from 'axios';

// withCredentials lets the browser send/receive the httpOnly auth cookie
export default axios.create({ baseURL: '/api', withCredentials: true });
