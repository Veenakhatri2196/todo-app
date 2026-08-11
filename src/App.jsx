import "./App.css";
import { useEffect, useState } from "react";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import TodoManager from "./components/TodoManager";
import AdminApp from "./components/admin/AdminApp";

function App() {
  const [page, setPage] = useState("signup");
  const [user, setUser] = useState(null);
  const [selectedList, setSelectedList] = useState(null);
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Task 7: Back Office Panel, opened via yoursite.com/#admin
  if (route === "#admin") {
    return <AdminApp />;
  }

  if (user) {
    if (selectedList) {
      return (
        <TodoManager
          user={user}
          list={selectedList}
          setSelectedList={setSelectedList}
        />
      );
    }

    return (
      <Dashboard
        user={user}
        setUser={setUser}
        setSelectedList={setSelectedList}
      />
    );
  }

  return (
    <>
      {page === "signup" ? (
        <Signup setPage={setPage} />
      ) : (
        <Login
          setPage={setPage}
          setUser={setUser}
        />
      )}

      <p style={{ textAlign: "center", marginTop: "20px" }}>
        <a href="#admin" className="admin-panel-link">
          🛠️ Admin Panel
        </a>
      </p>
    </>
  );
}

export default App;