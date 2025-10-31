import { Navigate } from 'react-router-dom';

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  if (token) {
    // Redirect them to the main page if they're already logged in
    return <Navigate to="/upload" replace />;
  }

  return children;
};

export default PublicRoute;