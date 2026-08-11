import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { DragDropContext } from "@hello-pangea/dnd";
import { auth, db } from "../firebase/firebase";
import TodoListCard from "./TodoListCard";
import TaskList from "./TaskList";

function Dashboard({
  user,
  setUser,
  setSelectedList,
}) {
  const [listName, setListName] = useState("");
  const [todoLists, setTodoLists] = useState([]);

  const fetchTodoLists = async () => {
    const snap = await getDocs(
      collection(db, "users", user.uid, "todoLists")
    );

    const listsData = await Promise.all(
      snap.docs.map(async (listDoc) => {
        const tasksSnap = await getDocs(
          collection(
            db,
            "users",
            user.uid,
            "todoLists",
            listDoc.id,
            "tasks"
          )
        );

        const tasks = tasksSnap.docs.map((t) => ({
          id: t.id,
          ...t.data(),
        }));

        return {
          id: listDoc.id,
          ...listDoc.data(),
          tasks,
        };
      })
    );

    setTodoLists(listsData);
  };

  useEffect(() => {
    if (user) {
      fetchTodoLists();
    }
  }, [user]);

  const handleCreateList = async () => {
    if (!listName.trim()) {
      alert("Enter a list name.");
      return;
    }

    await addDoc(
      collection(db, "users", user.uid, "todoLists"),
      {
        name: listName.trim(),
        ownerEmail: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    );

    setListName("");
    fetchTodoLists();
  };

  const handleRename = async (list) => {
    const newName = prompt(
      "Enter new list name",
      list.name
    );

    if (!newName || !newName.trim()) return;

    await updateDoc(
      doc(
        db,
        "users",
        user.uid,
        "todoLists",
        list.id
      ),
      {
        name: newName.trim(),
        updatedAt: serverTimestamp(),
      }
    );

    fetchTodoLists();
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this list?"
    );

    if (!confirmDelete) return;

    await deleteDoc(
      doc(
        db,
        "users",
        user.uid,
        "todoLists",
        id
      )
    );

    fetchTodoLists();
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId) return;

    const sourceListId = source.droppableId;
    const destListId = destination.droppableId;

    const sourceList = todoLists.find(
      (l) => l.id === sourceListId
    );
    const task = sourceList?.tasks.find(
      (t) => t.id === draggableId
    );

    if (!task) return;

    setTodoLists((prev) =>
      prev.map((l) => {
        if (l.id === sourceListId) {
          return {
            ...l,
            tasks: l.tasks.filter((t) => t.id !== draggableId),
          };
        }
        if (l.id === destListId) {
          const newTasks = [...l.tasks];
          newTasks.splice(destination.index, 0, task);
          return { ...l, tasks: newTasks };
        }
        return l;
      })
    );

    try {
      const { id, ...taskData } = task;
      const destListObj = todoLists.find((l) => l.id === destListId);

      await addDoc(
        collection(
          db,
          "users",
          user.uid,
          "todoLists",
          destListId,
          "tasks"
        ),
        {
          ...taskData,
          listName: destListObj?.name || taskData.listName || "",
          createdAt: serverTimestamp(),
        }
      );

      await deleteDoc(
        doc(
          db,
          "users",
          user.uid,
          "todoLists",
          sourceListId,
          "tasks",
          draggableId
        )
      );

      await updateDoc(
        doc(db, "users", user.uid, "todoLists", destListId),
        { updatedAt: serverTimestamp() }
      );

      await updateDoc(
        doc(db, "users", user.uid, "todoLists", sourceListId),
        { updatedAt: serverTimestamp() }
      );
    } catch (error) {
      alert("Failed to move task: " + error.message);
    } finally {
      fetchTodoLists();
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1>Welcome 👋</h1>

        <p>
          <strong>{user.email}</strong>
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
            margin: "20px 0",
          }}
        >
          <input
            type="text"
            placeholder="Enter To-Do List Name"
            value={listName}
            onChange={(e) =>
              setListName(e.target.value)
            }
            style={{
              flex: 1,
              padding: "10px",
            }}
          />

          <button onClick={handleCreateList}>
            + Create
          </button>
        </div>

        <h2>Your To-Do Lists</h2>

        {todoLists.length === 0 ? (
          <p>No To-Do Lists Found.</p>
        ) : (
          <>
            <p className="dnd-hint">
              Drag a task by its ⠿ handle into another list to
              move it there.
            </p>

            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="board-scroll">
                {todoLists.map((list) => (
                  <div className="board-column" key={list.id}>
                    <TodoListCard
                      list={list}
                      onOpen={setSelectedList}
                      onRename={handleRename}
                      onDelete={handleDelete}
                    />

                    <TaskList
                      tasks={list.tasks}
                      droppableId={list.id}
                      user={user}
                      list={list}
                      fetchTasks={fetchTodoLists}
                      emptyText="No tasks yet."
                    />
                  </div>
                ))}
              </div>
            </DragDropContext>
          </>
        )}

        <button
          onClick={handleLogout}
          style={{
            marginTop: "20px",
            background: "#dc2626",
            color: "#fff",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
