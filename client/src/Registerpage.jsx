import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "./api/http";

const RegisterPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [retypePassword, setRetypePassword] = useState("");
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
  };

  const handleRetypePasswordChange = (event) => {
    setRetypePassword(event.target.value);
    setPasswordMatch(event.target.value === password);
  };
  async function handleRegister(event) {
    event.preventDefault();
    setError("");
    if (!username || username.length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== retypePassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await http.post("/auth/register", { username, password });
      navigate("/login", { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error?.message ||
        "Registration failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
    
  }

  return (
    <div className='flex flex-col items-center justify-start h-screen'>
      <div className=''>
        <h1 className='text-3xl font-semibold mb-6 text-center'>Register</h1>
        <form className='flex flex-col gap-4'
        onSubmit={handleRegister}
        >
          {error ? (
            <div className="text-red-600 text-sm bg-white/60 border border-red-200 rounded p-2">
              {error}
            </div>
          ) : null}
          <input
            type="text"
            placeholder='Username'
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className='border-2 border-gray-300 p-2 rounded-md focus:outline-none focus:border-blue-500'
          />
          <input
            type="password"
            placeholder='Password'
            value={password}
            onChange={handlePasswordChange}
            className='border-2 border-gray-300 p-2 rounded-md focus:outline-none focus:border-blue-500'
          />
          <input
            type="password"
            placeholder='Retype Password'
            value={retypePassword}
            onChange={handleRetypePasswordChange}
            className={`border-2 p-2 rounded-md focus:outline-none ${
              passwordMatch ? "border-gray-300" : "border-red-500"
            } focus:border-blue-500`}
          />
          {!passwordMatch && (
            <p className='text-red-500'>Passwords do not match.</p>
          )}
          <button
            className='bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
            disabled={loading}
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
