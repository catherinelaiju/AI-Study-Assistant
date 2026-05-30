import React, { useState } from "react";
import { Loader2, FileText, HelpCircle } from "lucide-react";

export default function AIAssistant() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [answer, setAnswer] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingQA, setLoadingQA] = useState(false);
  const [error, setError] = useState("");

  // ✅ Fetch summary
  async function getSummary() {
    try {
      setLoadingSummary(true);
      setError("");
      setSummary("");

      const res = await fetch("http://localhost:5000/summarise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();

      if (!data || data.error) throw new Error(data.error || "No summary found");

      const generatedSummary = data.summary || "⚠️ Could not generate summary.";
      setSummary(generatedSummary);

      // ✅ Persist summary to Supabase
      if (generatedSummary !== "⚠️ Could not generate summary.") {
        await fetch("http://localhost:5000/persist-summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            original_text: text,
            summary_text: generatedSummary,
          }),
        });
      }

    } catch (err) {
      setError("Failed to summarise text. Please try again.");
      console.error("❌ Summarisation Error:", err);
    } finally {
      setLoadingSummary(false);
    }
  }

  // ✅ Fetch answer
  async function getAnswer() {
    try {
      setLoadingQA(true);
      setError("");
      setAnswer("");

      const res = await fetch("http://localhost:5000/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, context }),
      });

      const data = await res.json();

      if (!data || data.error) throw new Error(data.error || "No answer found");

      setAnswer(data.answer || "⚠️ Could not find an answer.");
    } catch (err) {
      setError("Failed to get an answer. Please try again.");
      console.error("❌ QA Error:", err);
    } finally {
      setLoadingQA(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-12 px-6 flex flex-col items-center">
      <h1 className="text-4xl font-extrabold text-indigo-700 mb-12 drop-shadow-sm">
        AI Study Assistant
      </h1>

      <div className="grid gap-10 md:grid-cols-2 w-full max-w-6xl">
        {/* Summarisation Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="text-indigo-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">
              Summarisation
            </h2>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your long text here..."
            className="w-full h-40 border rounded-lg p-4 focus:ring-2 focus:ring-indigo-400 mb-4 resize-none"
          />
          <button
            onClick={getSummary}
            disabled={loadingSummary || !text.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {loadingSummary ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Processing...
              </>
            ) : (
              "Summarise"
            )}
          </button>
          {summary && (
            <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
              <strong className="text-indigo-700">Summary:</strong>
              <p className="mt-2 text-gray-700">{summary}</p>
            </div>
          )}
        </div>

        {/* Question Answering Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition">
          <div className="flex items-center gap-3 mb-4">
            <HelpCircle className="text-green-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">
              Question Answering
            </h2>
          </div>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter your question..."
            className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-green-400 mb-4"
          />
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Provide context for the question..."
            className="w-full h-28 border rounded-lg p-3 focus:ring-2 focus:ring-green-400 mb-4 resize-none"
          />
          <button
            onClick={getAnswer}
            disabled={loadingQA || !question.trim() || !context.trim()}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {loadingQA ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Processing...
              </>
            ) : (
              "Get Answer"
            )}
          </button>
          {answer && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-100">
              <strong className="text-green-700">Answer:</strong>
              <p className="mt-2 text-gray-700">{answer}</p>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 max-w-2xl w-full text-center">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
