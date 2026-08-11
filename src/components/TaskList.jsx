import { Droppable, Draggable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";

function TaskList({
  tasks = [],
  fetchTasks,
  user,
  list,
  droppableId,
  title,
  emptyText = "No tasks available.",
}) {
  return (
    <div className="task-list">
      {title ? <h2>{title}</h2> : null}

      <Droppable droppableId={droppableId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`task-list-dropzone${
              snapshot.isDraggingOver ? " is-drag-over" : ""
            }`}
          >
            {tasks.length === 0 ? (
              <p>{emptyText}</p>
            ) : (
              tasks.map((task, index) => (
                <Draggable
                  key={task.id}
                  draggableId={task.id}
                  index={index}
                >
                  {(dragProvided, dragSnapshot) => (
                    <TaskCard
                      task={task}
                      user={user}
                      list={list}
                      fetchTasks={fetchTasks}
                      innerRef={dragProvided.innerRef}
                      draggableProps={dragProvided.draggableProps}
                      dragHandleProps={dragProvided.dragHandleProps}
                      isDragging={dragSnapshot.isDragging}
                    />
                  )}
                </Draggable>
              ))
            )}

            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

export default TaskList;
