function TodoListCard({
  list,
  onOpen,
  onRename,
  onDelete,
}) {
  return (
    <div className="todo-list-card">
      <h3>📂 {list.name}</h3>

      <div className="todo-actions">
        <button
          className="open-btn"
          onClick={() => onOpen(list)}
        >
          Open
        </button>

        <button
          className="rename-btn"
          onClick={() => onRename(list)}
        >
          Rename
        </button>

        <button
          className="delete-btn"
          onClick={() => onDelete(list.id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TodoListCard;