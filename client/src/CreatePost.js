import Editor from './Editor'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { http } from "./api/http";
export default function CreatePost() {
    const [title, setTitle] = useState('')
    const [summary, setSummary] = useState('')
    const [content, setContent] = useState('')
    // const [image, setImage] = useState('')
    const [redirect, setRedirect] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    async function createNewPost(ev) {
        ev.preventDefault()
        setError("");
        if (!title || !summary || !content) {
          setError("Please fill in title, summary, and content.");
          return;
        }
        setLoading(true);
        try {
          await http.post("/posts", { title, summary, content });
          setRedirect(true)
        } catch (err) {
          setError(err?.response?.data?.error?.message || "Failed to create post.");
        } finally {
          setLoading(false);
        }
        
    }
    if(redirect){
        return <Navigate to={"/"}/>
    }
    // function convertToBase64(e) {
    //     const file = e.target.files[0]
    //     const reader = new FileReader()
    //     reader.readAsDataURL(file)
    //     reader.onload = () => {
    //         setImage(reader.result)
    //     }       
    // }

    return (
        <form className='min-h-screen flex flex-col justify-start gap-3' onSubmit={createNewPost}>
            <h1 className='text-2xl font-bold'>Create Post</h1>
            {error ? (
              <div className="text-red-600 text-sm bg-white/60 border border-red-200 rounded p-2">
                {error}
              </div>
            ) : null}
       
            <input type="title" placeholder={'Title'} className='' value={title} onChange={ev=>setTitle(ev.target.value)}/>
            <input type="summary" placeholder={'Summary'} className='' value={summary} onChange={ev=>setSummary(ev.target.value)}/>
            {/* <input type="file" onChange={convertToBase64}/>
            {image==='' || image==null ?" ":<img src={image} alt=""/>} */}
            <Editor value={content} onChange={setContent}/>
            <button
              className={`bg-blue-500 text-white px-4 py-2 rounded-md ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Post"}
            </button>
        </form>
         
    )
}
