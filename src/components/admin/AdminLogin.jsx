import { useState } from "react";

// Static credentials as per Task 7 ("static as of now").
// Change these before sharing the app with anyone.
const ADMIN_ID = "admin";
const ADMIN_PASSWORD = "admin123";

function AdminLogin({ onLogin }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (userId === ADMIN_ID && password === ADMIN_PASSWORD) {
      onLogin();
    } else {
      alert("Invalid admin credentials.");
    }
  };

  return (
    <div className="admin-login-container">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <h2>Back Office Login</h2>

        <input
          type="text"
          placeholder="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">Login</button>

        <a href="#" className="admin-login-back">
          ← Back to app
        </a>
      </form>
    </div>
  );
}

export default AdminLogin;