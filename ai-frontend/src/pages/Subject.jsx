import React, { useState, useRef, useEffect } from "react";
import { Folder, Upload, FileText, Trash } from "lucide-react"; // added Trash icon

export default function SubjectNotes() {
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState("");
  const [activeSubject, setActiveSubject] = useState(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch subjects on mount
  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await fetch(`${API_URL}/folders`);
      const data = await res.json();
      if (res.ok) setSubjects(data);
    } catch (err) {
      console.error("Error fetching subjects:", err);
    }
  };

  // Fetch notes when active subject changes
  useEffect(() => {
    if (activeSubject) {
      fetchNotes(activeSubject.id);
    }
  }, [activeSubject]);

  const fetchNotes = async (folderId) => {
    try {
      const res = await fetch(`${API_URL}/notes?folder_id=${folderId}`);
      const data = await res.json();
      if (res.ok) {
        setNotes((prev) => ({
          ...prev,
          [folderId]: data,
        }));
      }
    } catch (err) {
      console.error("Error fetching notes:", err);
    }
  };

  // Add new subject
  const handleAddSubject = async () => {
    if (newSubject.trim() === "") return;
    try {
      const res = await fetch(`${API_URL}/folders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSubject }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubjects((prev) => [...prev, data]);
        setNewSubject("");
      } else {
        console.error("Failed to add subject:", data);
      }
    } catch (err) {
      console.error("Error adding subject:", err);
    }
  };

  // Delete subject
  const handleDeleteSubject = async (id) => {
    if (!confirm("Delete this subject and all its notes?")) return;
    try {
      const res = await fetch(`${API_URL}/folders/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSubjects(subjects.filter((s) => s.id !== id));
        const updatedNotes = { ...notes };
        delete updatedNotes[id];
        setNotes(updatedNotes);
        if (activeSubject?.id === id) setActiveSubject(null);
      }
    } catch (err) {
      console.error("Error deleting subject:", err);
    }
  };

  // Upload note
  const handleUploadNote = async () => {
    if (!title.trim() || !file) return;

    setLoading(true);
    // In a real app, you'd upload the file to Supabase Storage first.
    // For now, we'll simulate the URL as before but store it in DB.
    const fileUrl = URL.createObjectURL(file);

    try {
      const res = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          folder_id: activeSubject.id,
          file_name: file.name,
          file_url: fileUrl,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotes((prev) => ({
          ...prev,
          [activeSubject.id]: [...(prev[activeSubject.id] || []), data],
        }));
        setTitle("");
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        console.error("Failed to upload note:", data);
      }
    } catch (err) {
      console.error("Error uploading note:", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete note
  const handleDeleteNote = async (subjectId, noteId) => {
    if (!confirm("Delete this note?")) return;
    try {
      const res = await fetch(`${API_URL}/notes/${noteId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotes((prev) => ({
          ...prev,
          [subjectId]: prev[subjectId].filter((note) => note.id !== noteId),
        }));
      }
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-purple-700 mb-6">
        📚 Subject Notes
      </h1>

      {/* Add Subject */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
          placeholder="Enter subject name..."
          className="border p-2 rounded w-full"
        />
        <button
          onClick={handleAddSubject}
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        >
          + Add Subject
        </button>
      </div>

      {/* Subject Folders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {subjects.map((subj) => (
          <div
            key={subj.id}
            onClick={() => setActiveSubject(subj)}
            className={`p-6 rounded-xl shadow-md border flex flex-col items-center relative cursor-pointer transition ${activeSubject?.id === subj.id
              ? "bg-purple-100 border-purple-400"
              : "bg-white hover:shadow-lg"
              }`}
          >
            <Folder className="text-purple-600 mb-2" size={36} />
            <span className="font-medium text-lg">{subj.name}</span>

            {/* Delete subject button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteSubject(subj.id);
              }}
              className="absolute top-2 right-2 text-red-500 hover:text-red-700"
            >
              <Trash size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* Active Subject Panel */}
      {activeSubject && (
        <div className="mt-10 bg-white p-6 rounded-xl shadow-lg border">
          <h2 className="text-2xl font-semibold text-purple-700 mb-4 flex items-center gap-2">
            <Folder className="text-purple-600" /> {activeSubject.name}
          </h2>

          {/* Upload Section */}
          <div className="flex flex-col md:flex-row gap-3 mb-6">
            <input
              type="text"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border p-2 rounded flex-1"
            />
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => setFile(e.target.files[0])}
              className="border p-2 rounded"
            />
            <button
              onClick={handleUploadNote}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 flex items-center gap-2"
            >
              <Upload size={18} /> Upload
            </button>
          </div>

          {/* Notes List */}
          <h3 className="text-xl font-semibold mb-3">Notes</h3>
          {(!notes[activeSubject.id] || notes[activeSubject.id].length === 0) ? (
            <p className="text-gray-500 italic">No notes yet. Upload one!</p>
          ) : (
            <ul className="space-y-3">
              {notes[activeSubject.id].map((note) => (
                <li
                  key={note.id}
                  className="flex justify-between items-center bg-gray-50 p-3 rounded-lg shadow-sm border"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="text-purple-600" size={20} />
                    <span className="font-medium">{note.title}</span>
                  </div>
                  <div className="flex gap-3 items-center">
                    <a
                      href={note.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View
                    </a>
                    {/* Delete note button */}
                    <button
                      onClick={() => handleDeleteNote(activeSubject.id, note.id)}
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
      )}
    </div>
  );
}
