import React from 'react';
import './index.css';
import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from "./auth/AuthContext";
import Layout from './Layout';
import IndexPage from './IndexPage';
import Loginpage from './Loginpage';
import Registerpage from './Registerpage';
import CreatePost from './CreatePost';
import PostPage from './PostPage';
import EditPost from './EditPost';
import ProtectedRoute from "./auth/ProtectedRoute";

function App() {
  return (
    <div className="App">
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<IndexPage />} />
          <Route path="login" element={<Loginpage />} />
          <Route path="register" element={<Registerpage />} />
          <Route
            path="create"
            element={
              <ProtectedRoute>
                <CreatePost />
              </ProtectedRoute>
            }
          />
          <Route path="post/:id" element={<PostPage/>} />
          <Route
            path="edit/:id"
            element={
              <ProtectedRoute>
                <EditPost />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
    </div>
  );
}

export default App;
