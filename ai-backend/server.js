import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import { supabase } from "./supabaseClient.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const HF_API_KEY = process.env.HF_API_KEY;

if (!HF_API_KEY) {
  console.error("❌ Missing HF_API_KEY in .env file");
  process.exit(1);
}

// ✅ Hugging Face Router base
const HF_BASE_URL = "https://router.huggingface.co/hf-inference/models";

// --- MIDDLEWARE FOR MOCK AUTH (Simulating user_id) ---
// In a real app, you'd use supabase.auth.getUser(token)
const mockAuth = (req, res, next) => {
  // We'll use a hardcoded user_id for now if none provided, 
  // or expect it in headers for testing
  req.user_id = req.headers["x-user-id"] || "00000000-0000-0000-0000-000000000000";
  next();
};

// --- FOLDERS ROUTES ---
app.get("/folders", mockAuth, async (req, res) => {
  const { data, error } = await supabase
    .from("folders")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) return res.status(400).json(error);
  res.json(data);
});

app.post("/folders", mockAuth, async (req, res) => {
  const { name } = req.body;
  const { data, error } = await supabase
    .from("folders")
    .insert([{ name }])
    .select();
  if (error) {
    console.error("❌ Folder Insert Error:", error);
    return res.status(400).json(error);
  }
  if (!data || data.length === 0) {
    console.error("❌ Folder Insert Error: No data returned. Check RLS policies.");
    return res.status(500).json({ message: "Failed to create folder: No data returned" });
  }
  res.json(data[0]);
});

app.delete("/folders/:id", async (req, res) => {
  const { error } = await supabase.from("folders").delete().eq("id", req.params.id);
  if (error) return res.status(400).json(error);
  res.json({ message: "Folder deleted" });
});

// --- NOTES ROUTES ---
app.get("/notes", mockAuth, async (req, res) => {
  const { folder_id } = req.query;
  let query = supabase.from("notes").select("*");
  if (folder_id) query = query.eq("folder_id", folder_id);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) return res.status(400).json(error);
  res.json(data);
});

app.post("/notes", mockAuth, async (req, res) => {
  const { title, content, folder_id, file_name, file_url } = req.body;
  const { data, error } = await supabase
    .from("notes")
    .insert([{
      title,
      content: content || null,
      folder_id: folder_id || null,
      file_name: file_name || null,
      file_url: file_url || null,
      // user_id: req.user_id (omitting to avoid FK constraint issues if users table is missing)
    }])
    .select();
  if (error) {
    console.error("❌ Note Insert Error:", error);
    return res.status(400).json(error);
  }
  if (!data || data.length === 0) {
    console.error("❌ Note Insert Error: No data returned. Check RLS policies.");
    return res.status(500).json({ message: "Failed to create note: No data returned" });
  }
  res.json(data[0]);
});

app.delete("/notes/:id", async (req, res) => {
  const { error } = await supabase.from("notes").delete().eq("id", req.params.id);
  if (error) return res.status(400).json(error);
  res.json({ message: "Note deleted" });
});

// --- TASKS ROUTES ---
app.get("/tasks", mockAuth, async (req, res) => {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) return res.status(400).json(error);
  res.json(data);
});

app.post("/tasks", mockAuth, async (req, res) => {
  const { text } = req.body;
  const { data, error } = await supabase
    .from("tasks")
    .insert([{ text }])
    .select();
  if (error) {
    console.error("❌ Task Insert Error:", error);
    return res.status(400).json(error);
  }
  if (!data || data.length === 0) {
    console.error("❌ Task Insert Error: No data returned. Check RLS policies.");
    return res.status(500).json({ message: "Failed to create task: No data returned" });
  }
  res.json(data[0]);
});

app.patch("/tasks/:id", async (req, res) => {
  const { completed } = req.body;
  const { data, error } = await supabase
    .from("tasks")
    .update({ completed })
    .eq("id", req.params.id)
    .select();
  if (error) return res.status(400).json(error);
  res.json(data[0]);
});

app.delete("/tasks/:id", async (req, res) => {
  const { error } = await supabase.from("tasks").delete().eq("id", req.params.id);
  if (error) return res.status(400).json(error);
  res.json({ message: "Task deleted" });
});


// --- SUMMARIES ROUTES ---
app.post("/persist-summary", mockAuth, async (req, res) => {
  const { original_text, summary_text, note_id } = req.body;
  const { data, error } = await supabase
    .from("summaries")
    .insert([{ original_text, summary_text, note_id }])
    .select();
  if (error) return res.status(400).json(error);
  res.json(data[0]);
});

app.get("/summaries", mockAuth, async (req, res) => {
  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return res.status(400).json(error);
  res.json(data);
});

// --- AI CHATS ROUTES ---
app.get("/chats", mockAuth, async (req, res) => {
  const { data, error } = await supabase
    .from("ai_chats")
    .select("*, chat_messages(*)");
  if (error) return res.status(400).json(error);
  res.json(data);
});

app.post("/chats", mockAuth, async (req, res) => {
  const { title, messages } = req.body; // messages: [{role, content}]

  const { data: chat, error: chatError } = await supabase
    .from("ai_chats")
    .insert([{ title }])
    .select()
    .single();

  if (chatError) return res.status(400).json(chatError);

  if (messages && messages.length > 0) {
    const formattedMessages = messages.map(m => ({ ...m, chat_id: chat.id }));
    await supabase.from("chat_messages").insert(formattedMessages);
  }

  res.json(chat);
});


// ✅ Summarisation
app.post("/summarise", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({ error: "Text is required" });
    }

    const response = await axios.post(
      `${HF_BASE_URL}/facebook/bart-large-cnn/predict`,
      { inputs: text },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const summary = response.data?.[0]?.summary_text;

    if (!summary) {
      return res.status(500).json({ error: "No summary returned" });
    }

    res.json({ summary });
  } catch (err) {
    console.error("❌ Summarisation Error:", err.response?.data || err.message);
    res.status(500).json({ error: "Summarisation failed" });
  }
});

// ✅ Question Answering
app.post("/qa", async (req, res) => {
  try {
    const { question, context } = req.body;

    if (!question?.trim() || !context?.trim()) {
      return res.status(400).json({ error: "Question & context required" });
    }

    const response = await axios.post(
      `${HF_BASE_URL}/deepset/roberta-base-squad2/predict`,
      { inputs: { question, context } },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const answer = response.data?.answer;

    if (!answer) {
      return res.status(500).json({ error: "No answer returned" });
    }

    res.json({ answer });
  } catch (err) {
    console.error("❌ Q&A Error:", err.response?.data || err.message);
    res.status(500).json({ error: "Q&A failed" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
