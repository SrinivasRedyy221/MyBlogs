import { Link } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

export default function Header() {
  const { user, logout, bootstrapping } = useAuth();
  const username = user?.username;

  return (
    <header className="flex flex-row justify-between items-center gap-5 pb-8">
      <Link to="/" className="text-4xl font-bold text-black">MyBlog</Link>
      <nav>
        {bootstrapping ? (
          <div className="text-gray-700">Loading...</div>
        ) : username ? (
          <div className="flex flex-row justify-between gap-3 pt-3">
            <Link to="/create" className="cursor-pointer transition-transform hover:scale-105 ">Create new post</Link>
            <button
              onClick={logout}
              className="cursor-pointer transition-transform hover:scale-105"
            >
              Logout ({username})
            </button>
          </div>
        ) : (
          <div className="flex flex-row justify-between gap-3 pt-3">
            <Link to="/login" className="cursor-pointer transition-transform hover:scale-105 pr-3">Login</Link>
            <Link to="/register" className="cursor-pointer transition-transform hover:scale-105 pr-3">Register</Link>
          </div>
        )}
      </nav>
    </header>
  );
}
