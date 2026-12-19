import { useState } from 'react'
import { TaskPreview } from "./TaskPreview"
import {
    SortableContext,
    verticalListSortingStrategy
} from '@dnd-kit/sortable'

export function TaskList({ tasks, onRemoveTask, onUpdateTask, groupId }) {
    const [editingTaskId, setEditingTaskId] = useState(null)

    async function onSaveTitle(task, value) {
        const title = value.trim()

        if (title && title !== task.title) {
            await onUpdateTask({ ...task, title })
        }

        setEditingTaskId(prevId =>
            prevId === task.id ? null : prevId
        )
    }

    return (
        <SortableContext
            items={tasks.map(task => task.id)}
            strategy={verticalListSortingStrategy}>
            <ul className="task-list">
                {tasks.map(task =>
                    <li key={task.id}>
                        <TaskPreview
                            task={task}
                            groupId={groupId}
                            isEditing={editingTaskId === task.id}
                            onSaveTitle={onSaveTitle} />
                        <button onClick={() => setEditingTaskId(task.id)}>
                            <img src="/img/square-pen.svg" alt="Edit Task" />
                        </button>
                        <button onClick={() => onRemoveTask(task.id)}>
                            <img src="/img/trash.svg" alt="Delete Task" />
                        </button>
                    </li>
                )}
            </ul>
        </SortableContext>
    )
}