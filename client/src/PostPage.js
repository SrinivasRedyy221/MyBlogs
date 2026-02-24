import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { formatISO9075 } from 'date-fns';
import { Link } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { http } from "./api/http";

function PostPage() {
  const [postInfo, setPostInfo] = useState(null); // Initialize with null
  const { user } = useAuth();
  const { id } = useParams();
  
  useEffect(() => {
    http
      .get(`/posts/${id}`)
      .then((res) => setPostInfo(res.data))
      .catch((error) => {
        console.error("Error fetching post:", error);
        setPostInfo(null);
      });
  }, [id]); 

  if (!postInfo) {
    return <h1>Post not found</h1>;
  }

  const createdAtDate = new Date(postInfo.createdAt);
  const formattedDate = createdAtDate ? formatISO9075(createdAtDate) : "N/A";

  async function handleDelete(){
    try {
      await http.delete(`/posts/${id}`);
      window.location.href = "/";
    } catch (err) {
      console.error("Delete failed:", err);
      alert(err?.response?.data?.error?.message || "Failed to delete.");
    }
  }


  return (
    <div className="min-h-screen flex flex-col justify-start gap-5">
      <h1 className="text-4xl font-bold text-center">{postInfo.title}</h1>
      <div className="flex flex-row justify-evenly">
        <div>
        <time className="font-sans text-lg pt-4"><span className="font-bold text-">Published:</span> {formattedDate}</time>
        </div>
        <div>
        <h3 className=""><span className="font-bold">Author:</span>{postInfo.author.username}</h3>
        </div>
      </div>
      
      
      {user?.id && postInfo?.author?._id && user.id === postInfo.author._id ?
        <div className="flex justify-center gap-5">
          <Link to={`/edit/${postInfo._id}`} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            Edit this post
          </Link>
          <Link to={`/`} className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          onClick={handleDelete}>
            Delete
          </Link> 
      </div> : null}
      
      {/* Cover image is not enabled in the current backend (storage not configured) */}
      <h2 className="text-xl font-bold text-center">{postInfo.summary}</h2>

      <div className="text-center" dangerouslySetInnerHTML={{ __html: postInfo.content }} />
    </div>
  );
}

export default PostPage;
