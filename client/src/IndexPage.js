import Post from "./Post";
import { useEffect , useState } from "react";
import { http } from "./api/http";
function IndexPage() {
    const [posts,setPosts]=useState([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    useEffect(()=>{
      setLoading(true);
      setError("");
      http
        .get("/posts")
        .then((response) => {
          setPosts(response.data);
        })
        .catch((error) => {
          console.error("Error fetching posts:", error);
          setError("Failed to load posts. Check your connection and try again.");
        })
        .finally(() => setLoading(false));


    },[]);
    return (
        <div className="min-h-screen">
            <h1 className='text-2xl font-bold text-center'>Posts</h1>
            <p className='text-center'>Welcome to the blog</p>
            <div className='flex flex-col gap-3 pt-5'>
                {loading ? (
                  <>
                    <div className="glassmorphism p-4 animate-pulse">
                      <div className="h-6 w-2/3 bg-white/40 rounded" />
                      <div className="h-4 w-1/3 bg-white/40 rounded mt-3" />
                      <div className="h-4 w-5/6 bg-white/40 rounded mt-3" />
                    </div>
                    <div className="glassmorphism p-4 animate-pulse">
                      <div className="h-6 w-2/3 bg-white/40 rounded" />
                      <div className="h-4 w-1/3 bg-white/40 rounded mt-3" />
                      <div className="h-4 w-5/6 bg-white/40 rounded mt-3" />
                    </div>
                  </>
                ) : error ? (
                  <div className="text-red-700 bg-white/60 border border-red-200 rounded p-3">
                    {error}
                  </div>
                ) : posts.length > 0 ? (
                  posts.map((post) => <Post key={post._id} {...post} />)
                ) : (
                  <div className="text-gray-800 bg-white/50 rounded p-4 text-center">
                    No posts yet.
                  </div>
                )}
            </div>
        </div>
    );
    }

export default IndexPage;