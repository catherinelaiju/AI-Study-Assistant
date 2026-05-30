import { useState, useEffect } from "react";

// ✅ Helper to format date (YYYY-MM-DD)
const getToday = () => new Date().toISOString().split("T")[0];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Track streak
  const [streak, setStreak] = useState(0);

  // ✅ Daily motivation quote
  const [quote, setQuote] = useState("Loading...");

  // ✅ Timer / focus tracker
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // ✅ Fetch tasks from backend
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/tasks`);
      const data = await res.json();
      if (res.ok) {
        setTasks(data);
      } else {
        throw new Error(data.message || "Failed to fetch tasks");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load streak from localStorage
  useEffect(() => {
    const savedStreak = localStorage.getItem("study-streak");
    if (savedStreak) setStreak(parseInt(savedStreak, 10));
  }, []);

  // ✅ Fetch random quote from API
  useEffect(() => {
    fetch("https://api.quotable.io/random?tags=motivational|inspirational")
      .then((res) => res.json())
      .then((data) => setQuote(data.content))
      .catch(() =>
        setQuote(
          "Success is the sum of small efforts, repeated day in and day out."
        )
      );
  }, []);

  // ✅ Timer logic
  useEffect(() => {
    let interval;
    if (running) {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [running]);

  // ✅ Calculate progress dynamically
  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  // ✅ Update streak when tasks completed
  useEffect(() => {
    if (completedCount > 0) {
      const today = getToday();
      const lastStudyDay = localStorage.getItem("last-study-day");

      if (lastStudyDay === today) return; // already counted today

      // check if yesterday was studied
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      let newStreak = streak;
      if (lastStudyDay === yesterdayStr) {
        newStreak = streak + 1;
      } else {
        newStreak = 1; // reset streak
      }

      setStreak(newStreak);
      localStorage.setItem("study-streak", newStreak.toString());
      localStorage.setItem("last-study-day", today);
    }
  }, [completedCount, streak]);

  // ✅ Toggle task completion
  const toggleTask = async (id, currentCompleted) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !currentCompleted }),
      });
      if (res.ok) {
        setTasks(
          tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          )
        );
      }
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  // ✅ Add new task
  const addTask = async () => {
    if (newTask.trim() === "") return;
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newTask }),
      });
      const data = await res.json();
      if (res.ok) {
        setTasks((prev) => [...prev, data]);
        setNewTask("");
      } else {
        console.error("Failed to add task:", data);
      }
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  // ✅ Delete task
  const deleteTask = async (id) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTasks((prevTasks) => prevTasks.filter((t) => t.id !== id));
      } else {
        console.error("Failed to delete task:", await res.text());
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  // ✅ Format timer
  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Welcome */}
      <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
        Hi Catherine 👋
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Here’s your study dashboard for today ✨
      </p>

      {/* Progress */}
      <div className="p-6 bg-white/90 rounded-2xl shadow-xl backdrop-blur mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-3">
          Weekly Progress 📊
        </h2>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-4 transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="mt-3 text-sm text-gray-700">
          {Math.round(progress)}% completed this week 🎯
        </p>
        {progress === 100 && tasks.length > 0 && (
          <p className="mt-2 text-green-600 font-semibold">
            🎉 Congrats! You’ve completed all tasks today!
          </p>
        )}
      </div>

      {/* Tasks */}
      <div className="p-6 bg-white/90 rounded-2xl shadow-xl backdrop-blur mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Today’s Tasks ✅
        </h2>

        {/* Add task input */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            type="text"
            placeholder="Add a new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-400 outline-none"
          />
          <button
            onClick={addTask}
            className="px-5 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow hover:opacity-90 transition"
          >
            Add
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading tasks...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id, task.completed)}
                    className="w-5 h-5 accent-indigo-600"
                  />
                  <span
                    className={`${task.completed
                      ? "line-through text-gray-400"
                      : "text-gray-800"
                      }`}
                  >
                    {task.text}
                  </span>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-500 hover:text-red-700 font-medium transition"
                >
                  ✖
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Streaks + Quote + Timer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Study Streak */}
        <div className="p-6 bg-white/90 rounded-2xl shadow-xl backdrop-blur text-center">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Study Streak 🔥
          </h2>
          <p className="text-3xl font-bold text-indigo-600">{streak} days</p>
          <p className="text-sm text-gray-600">Keep it up!</p>
        </div>

        {/* Quote of the Day */}
        <div className="p-6 bg-white/90 rounded-2xl shadow-xl backdrop-blur">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Quote of the Day ✨
          </h2>
          <p className="italic text-gray-700">“{quote}”</p>
        </div>

        {/* Focus Timer */}
        <div className="p-6 bg-white/90 rounded-2xl shadow-xl backdrop-blur text-center">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Focus Timer ⏱️
          </h2>
          <p className="text-3xl font-bold text-indigo-600 mb-3">
            {formatTime(seconds)}
          </p>
          <div className="space-x-3">
            <button
              onClick={() => setRunning(!running)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:opacity-90 transition"
            >
              {running ? "Pause" : "Start"}
            </button>
            <button
              onClick={() => setSeconds(0)}
              className="px-4 py-2 bg-gray-300 rounded-lg hover:opacity-90 transition"
            >
              Reset
            </button>
          </div>
        </div>
      </div>


      {/* Achievements */}
      <div className="p-6 bg-white/90 rounded-2xl shadow-xl backdrop-blur mt-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-3">
          Achievements 🏆
        </h2>
        <div className="flex flex-wrap gap-3">
          {streak >= 3 && (
            <span className="px-3 py-1 bg-yellow-200 text-yellow-800 rounded-full text-sm font-medium">
              🔥 3-Day Streak
            </span>
          )}
          {streak >= 7 && (
            <span className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium">
              🌟 7-Day Streak
            </span>
          )}
          {progress === 100 && (
            <span className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm font-medium">
              ✅ 100% Tasks Done
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
