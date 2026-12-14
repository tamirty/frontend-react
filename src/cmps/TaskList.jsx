import { useDraggable } from '@dnd-kit/react'
import { TaskPreview } from "./TaskPreview"

export function TaskList({ tasks, onRemoveTask, onUpdateTask, groupId }) {
    return (
        <ul className="task-list">
            {tasks.map(task => (
                <DraggableTask
                    key={task.id}
                    task={task}
                    groupId={groupId}
                    onRemoveTask={onRemoveTask}
                    onUpdateTask={onUpdateTask}
                />
            ))}
        </ul>
    )
}
function DraggableTask({ task, groupId, onRemoveTask, onUpdateTask }) {
const { ref, handleRef, isDragging } = useDraggable({
    id: task.id,
    data: {
        taskId: task.id,
        groupId,
    },
})
return (
    <li ref={ref} className={isDragging ? 'dragging' : ''}>
        <button
            ref={handleRef}
            className="drag-handle"
            type="button"
            title="Drag task"
        >
            ⠿
        </button>

        <TaskPreview task={task} groupId={groupId} />

   <button
    type="button"
    className="task-action-btn remove-btn"
    onClick={() => onRemoveTask(task.id)}
>
    X
</button>

<button
    type="button"
    className="task-action-btn edit-btn"
    onClick={() => onUpdateTask(task)}
>
    Edit
</button>
    </li>
)
 }