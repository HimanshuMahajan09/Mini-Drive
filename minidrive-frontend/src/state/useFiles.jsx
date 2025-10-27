import { useEffect, useMemo, useRef, useState } from "react";
import API from "../api/axios";

export function formatBytes(n){
  if (n == null) return "—";
  const u = ["B","KB","MB","GB","TB"]; let i=0; let v=n;
  while (v >= 1024 && i < u.length-1){ v/=1024; i++; }
  return `${v.toFixed(v<10 && i>0 ? 1 : 0)} ${u[i]}`;
}

export function useFiles(){
  const [files,setFiles] = useState([]);
  const [query,setQuery] = useState("");
  const [selected,setSelected] = useState(null); // file id
  const [toast,setToast] = useState(null);       // {message, actionLabel?, onAction?}
  const timers = useRef([]);

  const fetchFiles = async () => {
    try {
      const response = await API.get("/files");
      setFiles(response.data.data);
    } catch (error) {
      console.error("Error fetching files:", error);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(()=>()=>{ timers.current.forEach(clearTimeout); },[]);

  const filtered = useMemo(()=>{
    const q = query.trim().toLowerCase();
    if(!q) return files;
    return files.filter(f =>
      [f.name,f.kind,f.type,f.path,f.status].some(x => (x||"").toLowerCase().includes(q))
    );
  },[files,query]);

  const get = id => files.find(f=>f.id===id);

  const remove = async (id) => {
    try {
      await API.delete(`/files/${id}`);
      setFiles(files.filter((file) => file._id !== id));
    } catch (error) {
      console.error("Error deleting file:", error);
    }
  };

  const share = async (id) => {
    const link = `${location.origin}/share/${id}`;
    try { await navigator.clipboard.writeText(link); 
      setToast({message:"Link copied to clipboard"});
    } catch { setToast({message:link}); }
    return link;
  };

  const download = async (id) => {
    try {
      const response = await API.get(`/files/${id}`, {
        responseType: "blob",
      });
      const file = files.find((f) => f._id === id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.name);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  return {
    files, setFiles,
    filtered,
    query, setQuery,
    selected,
    showDetails:setSelected,
    hideDetails:()=>setSelected(null),
    get,
    refresh: fetchFiles,
    actions:{ remove, share, download },
    toast, setToast
  };
}
