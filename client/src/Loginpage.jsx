import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

const Loginpage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        if (!username || !password) {
          setError("Please enter username and password.");
          return;
        }
        setLoading(true);
        try {
          await login({ username, password });
          const to = location.state?.from || "/";
          navigate(to, { replace: true });
        } catch (err) {
          const msg =
            err?.response?.data?.error?.message ||
            "Login failed. Please try again.";
          setError(msg);
        } finally {
          setLoading(false);
        }
    }

    return (
        <div className='flex flex-col items-center justify-start h-screen'>
            <h1 className='font-serif font-bold text-4xl pb-10'>Login</h1>
            <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
                {error ? (
                  <div className="text-red-600 text-sm bg-white/60 border border-red-200 rounded p-2">
                    {error}
                  </div>
                ) : null}
                <input
                    type="text"
                    placeholder='Username'
                    className='border-2 border-gray-400 p-2 rounded-md'
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                />
                <input
                    type="password"
                    placeholder='Password'
                    className='border-2 border-gray-400 p-2 rounded-md'
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />
                <button
                  className={`bg-blue-500 text-white p-2 rounded-md ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    );
}

export default Loginpage;
