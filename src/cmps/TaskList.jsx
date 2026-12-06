import { TaskPreview } from "./TaskPreview"

export function TaskList({ tasks, onRemoveTask, onUpdateTask }) {
    return (
        <ul className="task-list">
            {tasks.map(task =>
                <li key={task.id}>
                    <TaskPreview task={task} />
                    <button onClick={() => onRemoveTask(task.id)}>X</button>
                    <button onClick={() => onUpdateTask(task)}>Edit</button>
                </li>
            )}
        </ul>
    )
}