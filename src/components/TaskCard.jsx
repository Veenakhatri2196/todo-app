import { useState } from "react";
import { doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

function TaskCard({
  task,
  user,
  list,
  fetchTasks,
  innerRef,
  draggableProps = {},
  dragHandleProps,
  isDragging,
}) {
  const [isEditing, setIsEditing] = useState(false);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [priority, setPriority] = useState(task.priority);

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    await deleteDoc(
      doc(
        db,
        "users",
        user.uid,
        "todoLists",
        list.id,
        "tasks",
        task.id
      )
    );

    fetchTasks();
  };

  const handleUpdate = async () => {
    if (!title.trim() || !description.trim() || !dueDate) {
      alert("Please fill all fields.");
      return;
    }

    await updateDoc(
      doc(
        db,
        "users",
        user.uid,
        "todoLists",
        list.id,
        "tasks",
        task.id
      ),
      {
        title,
        description,
        dueDate,
        priority,
      }
    );

    setIsEditing(false);
    fetchTasks();
  };

  return (
    <div
      ref={innerRef}
      {...draggableProps}
      className={`task-card${isDragging ? " task-card-dragging" : ""}`}
      style={{
        ...(draggableProps.style || {}),
        border: "1px solid #334155",
        borderRadius: "12px",
        padding: "15px",
        marginBottom: "15px",
        background: "#0f172a",
      }}
    >
      {dragHandleProps && (
        <div
          className="task-drag-handle"
          title="Drag to move task"
          {...dragHandleProps}
        >
          ⠿ Drag
        </div>
      )}

      {isEditing ? (
        <>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            rows={3}
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
          />

          <input
            type="date"
            value={dueDate}
            onChange={(e) =>
              setDueDate(e.target.value)
            }
          />

          <select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value)
            }
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "15px",
            }}
          >
            <button onClick={handleUpdate}>
              Save
            </button>

            <button
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <h3>{task.title}</h3>

          <p>
            <strong>Description:</strong>{" "}
            {task.description}
          </p>

          <p>
            <strong>Due Date:</strong>{" "}
            {task.dueDate}
          </p>

          <p>
            <strong>Priority:</strong>{" "}
            <span
              style={{
                padding: "4px 10px",
                borderRadius: "20px",
                color: "#fff",
                background:
                  priority === "High"
                    ? "#ef4444"
                    : priority === "Medium"
                    ? "#f59e0b"
                    : "#22c55e",
              }}
            >
              {task.priority}
            </span>
          </p>

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "15px",
            }}
          >
            <button
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>

            <button
              onClick={handleDelete}
              style={{
                background: "#dc2626",
                color: "#fff",
              }}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default TaskCard;