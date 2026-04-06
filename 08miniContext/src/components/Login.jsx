import React, { useState, useContext } from "react";
import UserContext from "../Context/UserContext";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const { setUser } = useContext(UserContext);

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent page refresh

    if (username.trim() && password.trim()) {
      // Set user data in context
      setUser({
        username: username,
        email: `${username}@example.com`,
        id: Date.now(),
      });

      // Clear the form
      setUsername("");
      setPassword("");

      alert("Login successful!");
    } else {
      alert("Please fill in both username and password");
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
        />{" "}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

export default Login;
