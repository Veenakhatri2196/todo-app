import { useEffect, useState } from "react";
import {
  collection,
  collectionGroup,
  getDocs,
} from "firebase/firestore";
import { db } from "../../firebase/firebase";
import DataTable from "./DataTable";

const MENU_ITEMS = [
  { key: "users", label: "Users" },
  { key: "taskLists", label: "Task Lists" },
  { key: "tasks", label: "Tasks" },
];

function formatDate(ts) {
  if (!ts || typeof ts.toDate !== "function") return "-";
  try {
    return ts.toDate().toLocaleString();
  } catch {
    return "-";
  }
}

function AdminPanel({ onLogout }) {
  const [activeMenu, setActiveMenu] = useState("users");
  const [loading, setLoading] = useState(false);

  const [users, setUsers] = useState([]);
  const [taskLists, setTaskLists] = useState([]);
  const [tasks, setTasks] = useState([]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "users"));

      setUsers(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            email: data.email || "-",
            password: data.password || "-",
            signupTime: formatDate(data.signupTime),
            ip: data.ip || "-",
          };
        })
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskLists = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collectionGroup(db, "todoLists"));

      const listsWithCounts = await Promise.all(
        snap.docs.map(async (d) => {
          const data = d.data();
          const tasksSnap = await getDocs(collection(d.ref, "tasks"));

          return {
            id: d.id,
            title: data.name || "-",
            createdBy: data.ownerEmail || "-",
            taskCount: tasksSnap.size,
            creationTime: formatDate(data.createdAt),
            lastUpdated: formatDate(data.updatedAt || data.createdAt),
          };
        })
      );

      setTaskLists(listsWithCounts);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collectionGroup(db, "tasks"));

      setTasks(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title || "-",
            description: data.description || "-",
            listTitle: data.listName || "-",
            createdBy: data.createdByEmail || "-",
            creationTime: formatDate(data.createdAt),
          };
        })
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeMenu === "users") fetchUsers();
    if (activeMenu === "taskLists") fetchTaskLists();
    if (activeMenu === "tasks") fetchTasks();
  }, [activeMenu]);

  const columnsByMenu = {
    users: [
      { key: "email", label: "Email ID" },
      { key: "password", label: "Password" },
      { key: "signupTime", label: "Signup Time" },
      { key: "ip", label: "IP" },
    ],
    taskLists: [
      { key: "title", label: "Task List Title" },
      { key: "createdBy", label: "Created By" },
      { key: "taskCount", label: "No. of Tasks" },
      { key: "creationTime", label: "Creation Time" },
      { key: "lastUpdated", label: "Last Updated" },
    ],
    tasks: [
      { key: "title", label: "Task Title" },
      { key: "description", label: "Task Description" },
      { key: "listTitle", label: "Task List Title" },
      { key: "createdBy", label: "Created By" },
      { key: "creationTime", label: "Creation Time" },
    ],
  };

  const rowsByMenu = { users, taskLists, tasks };

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <h2>Back Office</h2>

        {MENU_ITEMS.map((item) => (
          <button
            key={item.key}
            className={activeMenu === item.key ? "admin-menu-active" : ""}
            onClick={() => setActiveMenu(item.key)}
          >
            {item.label}
          </button>
        ))}

        <button className="admin-logout-btn" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <main className="admin-content">
        <h1>{MENU_ITEMS.find((m) => m.key === activeMenu)?.label}</h1>

        <DataTable
          columns={columnsByMenu[activeMenu]}
          rows={rowsByMenu[activeMenu]}
          loading={loading}
        />
      </main>
    </div>
  );
}

export default AdminPanel;
