import { TaskPreview } from "./TaskPreview"
import {
    SortableContext,
    verticalListSortingStrategy
} from '@dnd-kit/sortable'

export function TaskList({ tasks, onRemoveTask, onUpdateTask, groupId }) {
    return (
        <SortableContext
            items={tasks.map(task => task.id)}
            strategy={verticalListSortingStrategy}>
            <ul className="task-list">
                {tasks.map(task =>
                    <li key={task.id}>
                        <TaskPreview
                            task={task}
                            groupId={groupId} />
                        <button onClick={() => onRemoveTask(task.id)}>X</button>
                        <button onClick={() => onUpdateTask(task)}>Edit</button>
                    </li>
                )}
            </ul>
        </SortableContext>
    )
}