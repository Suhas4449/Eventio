import React, { useState } from "react";
import "./Signup.css";

function Signup({ onSignup, switchMode, loading = false, error = "" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    await onSignup({ name, email, password });
  };

  return (
    <div className="auth-form">
      <p className="eyebrow">Create account</p>
      <h3>Sign up</h3>
      <form onSubmit={handleSubmit} className="input-stack">
        <label className="input-control">
          <span>Name</span>
          <input
            type="text"
            placeholder="Morgan Lee"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="input-control">
          <span>Email</span>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="input-control">
          <span>Password</span>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button className="primary" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>
      {error && <p className="error-text">{error}</p>}
      <p className="switcher">
        Already have an account?{" "}
        <button type="button" onClick={switchMode} className="link-button">
          Login
        </button>
      </p>
    </div>
  );
}

export default Signup;
