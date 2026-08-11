import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { DragDropContext } from "@hello-pangea/dnd";
import { db } from "../firebase/firebase";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";

const PRIORITIES = [
  { key: "High", label: "🔴 High Priority" },
  { key: "Medium", label: "🟡 Medium Priority" },
  { key: "Low", label: "🟢 Low Priority" },
];

function TodoManager({
  user,
  list,
  setSelectedList,
}) {
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    if (!user || !list) return;

    const snap = await getDocs(
      collection(
        db,
        "users",
        user.uid,
        "todoLists",
        list.id,
        "tasks"
      )
    );

    const data = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setTasks(data);
  };

  useEffect(() => {
    fetchTasks();
  }, [list]);

  const handleAddTask = async (task) => {
    await addDoc(
      collection(
        db,
        "users",
        user.uid,
        "todoLists",
        list.id,
        "tasks"
      ),
      {
        ...task,
        createdByEmail: user.email,
        listName: list.name,
        createdAt: serverTimestamp(),
      }
    );

    await updateDoc(
      doc(db, "users", user.uid, "todoLists", list.id),
      { updatedAt: serverTimestamp() }
    );

    fetchTasks();
  };

  const handlePriorityDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId) return;

    const newPriority = destination.droppableId.replace(
      "priority-",
      ""
    );

    setTasks((prev) =>
      prev.map((t) =>
        t.id === draggableId
          ? { ...t, priority: newPriority }
          : t
      )
    );

    try {
      await updateDoc(
        doc(
          db,
          "users",
          user.uid,
          "todoLists",
          list.id,
          "tasks",
          draggableId
        ),
        { priority: newPriority }
      );

      await updateDoc(
        doc(db, "users", user.uid, "todoLists", list.id),
        { updatedAt: serverTimestamp() }
      );
    } catch (error) {
      alert("Failed to update priority: " + error.message);
    } finally {
      fetchTasks();
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">

        <button
          onClick={() => setSelectedList(null)}
          style={{
            marginBottom: "20px",
          }}
        >
          ← Back
        </button>

        <h1>📂 {list.name}</h1>

        <TaskForm onAddTask={handleAddTask} />

        <h2>Your Tasks</h2>
        <p className="dnd-hint">
          Drag a task by its ⠿ handle into another column to
          change its priority.
        </p>

        <DragDropContext onDragEnd={handlePriorityDragEnd}>
          <div className="priority-board">
            {PRIORITIES.map((p) => (
              <TaskList
                key={p.key}
                title={p.label}
                droppableId={`priority-${p.key}`}
                tasks={tasks.filter(
                  (t) => t.priority === p.key
                )}
                fetchTasks={fetchTasks}
                user={user}
                list={list}
                emptyText="No tasks here."
              />
            ))}
          </div>
        </DragDropContext>

      </div>
    </div>
  );
}

export default TodoManager;
