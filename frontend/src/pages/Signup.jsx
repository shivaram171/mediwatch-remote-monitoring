import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    username: "",
    full_name: "",
    email: "",
    password: "",
    role: "patient",
  });
  const [err, setErr] = useState("");

  const onChange = (e) =>
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await axios.post("http://localhost:8000/auth/register", form);
      nav("/login");
    } catch (e) {
      setErr(e.response?.data?.detail || "Signup failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md p-6 bg-slate-900 rounded-xl shadow-soft">
        <h2 className="text-xl font-semibold mb-4">Create account</h2>
        {err && <div className="mb-3 text-sm text-red-300">{err}</div>}
        <form onSubmit={submit} className="space-y-3">
          <input
            name="full_name"
            placeholder="Full name"
            value={form.full_name}
            onChange={onChange}
            className="w-full p-2 rounded bg-slate-800"
          />
          <input
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={onChange}
            className="w-full p-2 rounded bg-slate-800"
          />
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={onChange}
            className="w-full p-2 rounded bg-slate-800"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            className="w-full p-2 rounded bg-slate-800"
          />
          <select
            name="role"
            value={form.role}
            onChange={onChange}
            className="w-full p-2 rounded bg-slate-800"
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
          <button className="w-full p-2 rounded bg-emerald-500">Sign up</button>
        </form>
        <div className="mt-3 text-sm text-slate-400">
          Already have account?{" "}
          <button
            onClick={() => nav("/login")}
            className="text-emerald-300 underline"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}
