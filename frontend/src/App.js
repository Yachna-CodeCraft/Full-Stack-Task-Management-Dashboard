// ============================================================
// TaskFlow — Single Page App
// Everything lives here: Auth + Task Manager
// Uses React conditional rendering — NO routing, NO pages
// ============================================================
import React, { useState, useEffect } from "react";
import axios from "axios";

// ── Axios base config ─────────────────────────────────────────
const API = axios.create({ baseURL: "http://localhost:8000/api" });

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ════════════════════════════════════════════════════════════
// ROOT APP COMPONENT
// Shows AuthCard or TaskManager based on login state
// ════════════════════════════════════════════════════════════
export default function App() {
  const [user,    setUser]    = useState(null);   // logged-in user object
  const [loading, setLoading] = useState(true);   // restoring session

  // Restore session from localStorage on first load
  useEffect(() => {
    const savedUser  = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    if (savedUser && savedToken) setUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (loading) return <PageWrapper><p className="text-center text-muted py-5">Loading…</p></PageWrapper>;

  return (
    <PageWrapper>
      {/* Conditional render: show auth OR task manager */}
      {!user
        ? <AuthCard     onLogin={handleLogin} />
        : <TaskManager  user={user} onLogout={handleLogout} />
      }
    </PageWrapper>
  );
}

// ── Centered page wrapper ─────────────────────────────────────
function PageWrapper({ children }) {
  return (
    <div className="page-bg">
      <div className="card-wrapper">
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// AUTH CARD — Login / Register toggle
// ════════════════════════════════════════════════════════════
function AuthCard({ onLogin }) {
  const [mode,    setMode]    = useState("login");  // "login" | "register"
  const [form,    setForm]    = useState({ name: "", email: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const payload  = isRegister ? form : { email: form.email, password: form.password };
      const res      = await API.post(endpoint, payload);
      onLogin(res.data.user, res.data.access_token);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(isRegister ? "login" : "register");
    setError("");
    setForm({ name: "", email: "", password: "" });
  };

  return (
    <div className="main-card">
      {/* Logo */}
      <div className="brand mb-4">
        <span className="brand-dot">✦</span>
        <span className="brand-name">TaskFlow</span>
      </div>

      <h2 className="card-heading">{isRegister ? "Create account" : "Welcome back"}</h2>
      <p className="card-sub">{isRegister ? "Sign up to get started" : "Sign in to your workspace"}</p>

      {/* Error alert */}
      {error && <div className="err-box">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* Name field — only on register */}
        {isRegister && (
          <div className="mb-3">
            <label className="field-label">Full name</label>
            <input type="text" name="name" className="field-input"
              placeholder="Jane Doe" value={form.name}
              onChange={handleChange} required />
          </div>
        )}

        <div className="mb-3">
          <label className="field-label">Email</label>
          <input type="email" name="email" className="field-input"
            placeholder="you@example.com" value={form.email}
            onChange={handleChange} required />
        </div>

        <div className="mb-4">
          <label className="field-label">Password</label>
          <input type="password" name="password" className="field-input"
            placeholder={isRegister ? "At least 6 characters" : "Your password"}
            value={form.password} onChange={handleChange} required />
        </div>

        <button type="submit" className="btn-blue w-100" disabled={loading}>
          {loading ? "Please wait…" : isRegister ? "Create Account" : "Sign In"}
        </button>
      </form>

      <p className="switch-text">
        {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
        <button className="switch-link" onClick={switchMode}>
          {isRegister ? "Sign in" : "Register"}
        </button>
      </p>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// TASK MANAGER — shown after login
// ════════════════════════════════════════════════════════════
function TaskManager({ user, onLogout }) {
  const [tasks,     setTasks]     = useState([]);
  const [newTitle,  setNewTitle]  = useState("");
  const [editId,    setEditId]    = useState(null);   // which task is being edited
  const [editTitle, setEditTitle] = useState("");
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  // Load tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await API.get("/tasks/");
      setTasks(res.data);
    } catch {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  // ── Add new task ──────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await API.post("/tasks/", { title: newTitle.trim() });
      setTasks([res.data, ...tasks]);
      setNewTitle("");
    } catch {
      setError("Failed to add task.");
    }
  };

  // ── Delete task ───────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch {
      setError("Failed to delete task.");
    }
  };

  // ── Toggle complete/pending ───────────────────────────────
  const handleToggle = async (task) => {
    try {
      const res = await API.put(`/tasks/${task.id}`, { completed: !task.completed });
      setTasks(tasks.map((t) => (t.id === task.id ? res.data : t)));
    } catch {
      setError("Failed to update task.");
    }
  };

  // ── Save edit ─────────────────────────────────────────────
  const handleEditSave = async (id) => {
    if (!editTitle.trim()) return;
    try {
      const res = await API.put(`/tasks/${id}`, { title: editTitle.trim() });
      setTasks(tasks.map((t) => (t.id === id ? res.data : t)));
      setEditId(null);
    } catch {
      setError("Failed to update task.");
    }
  };

  const startEdit = (task) => {
    setEditId(task.id);
    setEditTitle(task.title);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditTitle("");
  };

  return (
    <div className="main-card">
      {/* Header row */}
      <div className="tm-header">
        <div>
          <div className="brand mb-1">
            <span className="brand-dot">✦</span>
            <span className="brand-name">TaskFlow</span>
          </div>
          <p className="tm-welcome">Hello, <strong>{user.name}</strong> 👋</p>
        </div>
        <button className="btn-logout" onClick={onLogout}>Sign out</button>
      </div>

      {/* Stats row */}
      <div className="stats-row">
        <div className="stat-pill">
          <span className="stat-num">{tasks.length}</span>
          <span className="stat-lbl">Total</span>
        </div>
        <div className="stat-pill">
          <span className="stat-num">{tasks.filter((t) => t.completed).length}</span>
          <span className="stat-lbl">Done</span>
        </div>
        <div className="stat-pill">
          <span className="stat-num">{tasks.filter((t) => !t.completed).length}</span>
          <span className="stat-lbl">Pending</span>
        </div>
      </div>

      {error && <div className="err-box">{error}</div>}

      {/* Add task form */}
      <form onSubmit={handleAdd} className="add-form">
        <input
          type="text"
          className="field-input"
          placeholder="Add a new task…"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <button type="submit" className="btn-blue add-btn">Add</button>
      </form>

      {/* Task list */}
      <div className="task-list">
        {loading && <p className="text-center text-muted py-4">Loading…</p>}

        {!loading && tasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No tasks yet. Add one above!</p>
          </div>
        )}

        {tasks.map((task) => (
          <div key={task.id} className={`task-item ${task.completed ? "task-done" : ""}`}>

            {/* Edit mode */}
            {editId === task.id ? (
              <div className="edit-row">
                <input
                  className="field-input edit-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  autoFocus
                />
                <button className="btn-blue btn-sm-blue" onClick={() => handleEditSave(task.id)}>Save</button>
                <button className="btn-ghost btn-sm-ghost" onClick={cancelEdit}>Cancel</button>
              </div>
            ) : (
              /* Normal view */
              <div className="task-row">
                {/* Title + badge */}
                <div className="task-left">
                  <span className={`task-title ${task.completed ? "crossed" : ""}`}>
                    {task.title}
                  </span>
                  <span className={`status-badge ${task.completed ? "badge-done" : "badge-pending"}`}>
                    {task.completed ? "Completed" : "Pending"}
                  </span>
                </div>

                {/* Action buttons */}
                <div className="task-actions">
                  {/* Mark complete / undo */}
                  <button
                    className={`action-btn ${task.completed ? "btn-undo" : "btn-complete"}`}
                    onClick={() => handleToggle(task)}
                    title={task.completed ? "Mark pending" : "Mark complete"}
                  >
                    {task.completed ? "↩" : "✓"}
                  </button>

                  {/* Edit — only for pending tasks */}
                  {!task.completed && (
                    <button className="action-btn btn-edit" onClick={() => startEdit(task)} title="Edit">
                      ✎
                    </button>
                  )}

                  {/* Delete */}
                  <button className="action-btn btn-delete" onClick={() => handleDelete(task.id)} title="Delete">
                    ✕
                  </button>
                </div>
              </div>
            )}

          </div>
        ))}
      </div>
    </div>
  );
}
