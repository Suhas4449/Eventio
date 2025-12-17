import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin, switchMode, loading = false, error = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    await onLogin({ email, password });
  };

  return (
    <div className="auth-form">
      <p className="eyebrow">Returning planner</p>
      <h3>Login</h3>
      <form onSubmit={handleSubmit} className="input-stack">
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
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      {error && <p className="error-text">{error}</p>}
      <p className="switcher">
        New here?{" "}
        <button type="button" onClick={switchMode} className="link-button">
          Create an account
        </button>
      </p>
    </div>
  );
}

export default Login;
