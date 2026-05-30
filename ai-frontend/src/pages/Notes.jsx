import React, { useState, useEffect } from "react";
import { FileText, Upload, Trash, Loader2 } from "lucide-react";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setFetching(true);
      const res = await fetch(`${API_URL}/notes`);
      const data = await res.json();
      if (res.ok) setNotes(data);
    } catch (err) {
      console.error("Error fetching notes:", err);
    } finally {
      setFetching(false);
    }
  };

  const handleUpload = async () => {
    if (!title.trim() || !file) return;
    setLoading(true);

    const fileUrl = URL.createObjectURL(file);

    try {
      const res = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          file_name: file.name,
          file_url: fileUrl,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotes([data, ...notes]);
        setTitle("");
        setFile(null);
      }
    } catch (err) {
      console.error("Error uploading note:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this note?")) return;
    try {
      const res = await fetch(`${API_URL}/notes/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotes(notes.filter((n) => n.id !== id));
      }
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        📝 Notes Library
      </h1>

      {/* Upload */}
      <div className="flex flex-col md:flex-row gap-3 mb-8 bg-white p-5 rounded-2xl shadow-lg border">
        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
        />
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="border p-2 rounded-lg"
        />
        <button
          onClick={handleUpload}
          disabled={loading}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {/* Notes List */}
      {fetching ? (
        <div className="flex justify-center p-10">
          <Loader2 className="animate-spin text-purple-600" size={40} />
        </div>
      ) : notes.length === 0 ? (
        <p className="text-gray-500 italic">No notes uploaded yet. 📂</p>
      ) : (
        <ul className="space-y-4">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex justify-between items-center bg-white p-4 rounded-xl shadow border hover:shadow-lg transition"
            >
              <div className="flex items-center gap-3">
                <FileText className="text-purple-600" size={22} />
                <div>
                  <p className="font-semibold">{note.title}</p>
                  <p className="text-sm text-gray-500">{note.file_name}</p>
                </div>
              </div>
              <div className="flex gap-4 items-center">
                <a
                  href={note.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  View
                </a>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash size={18} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
