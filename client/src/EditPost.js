import {useEffect, useState} from "react";
import {Navigate, useParams} from "react-router-dom";
import Editor from "./Editor";
import { http } from "./api/http";

export default function EditPost() {
  const {id} = useParams();
  const [title,setTitle] = useState('');
  const [summary,setSummary] = useState('');
  const [content,setContent] = useState('');
  const [redirect,setRedirect] = useState(false);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");

  useEffect(() => {
    http
      .get(`/posts/${id}`)
      .then((response) => {
        const postInfo = response.data;
        setTitle(postInfo.title);
        setContent(postInfo.content);
        setSummary(postInfo.summary);
      })
      .catch((err) => {
        setError(err?.response?.data?.error?.message || "Failed to load post.");
      });
  }, [id]);

  async function updatePost(ev) {
    ev.preventDefault();
    setError("");
    if (!title || !summary || !content) {
      setError("Please fill in title, summary, and content.");
      return;
    }
    setLoading(true);
    try {
      await http.put(`/posts/${id}`, { title, summary, content });
      setRedirect(true);
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Failed to update post.");
    } finally {
      setLoading(false);
    }
  }


  if (redirect) {
    return <Navigate to={'/post/'+id} />
  }

  return ( 
    <div className="h-screen">
    <div className="">
    <form onSubmit={updatePost} className="flex flex-col justify-start gap-4">
      {error ? (
        <div className="text-red-600 text-sm bg-white/60 border border-red-200 rounded p-2">
          {error}
        </div>
      ) : null}
      <input type="title"
             placeholder={'Title'}
             value={title}
             onChange={ev => setTitle(ev.target.value)} />
      <input type="summary"
             placeholder={'Summary'}
             value={summary}
             onChange={ev => setSummary(ev.target.value)} />
      <Editor onChange={setContent} value={content} />
      <button
        className={`w-full bg-blue-200 ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
        disabled={loading}
      >
        {loading ? "Updating..." : "Update post"}
      </button>
    </form>
    </div>
    </div>
  );
}