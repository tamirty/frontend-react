import { useDroppable } from '@dnd-kit/react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'

import { boardService } from '../services/board'
import { TaskList } from './TaskList'
import { addNewTask, removeTask, updateTask } from '../store/actions/task.actions'

export function GroupPreview({ group, onUpdateGroup, onRemoveGroup }) {
    const { boardId } = useParams()

    const [isEditing, setIsEditing] = useState(false)
    const { ref, isDropTarget } = useDroppable({
    id: `group-${group.id}`,
    data: {
        groupId: group.id,
    },
})
    const [title, setTitle] = useState(group.title)
    const colors = boardService.getGroupColors()

    function onSaveTitle() {
        setIsEditing(false)

        if (!title.trim() || title === group.title) {
            setTitle(group.title)
            return
        }
        onUpdateGroup({ ...group, title })
    }

    async function onAddTask() {
        const task = boardService.getEmptyTask()
        task.title = prompt('Task name?')

        if (!task.title?.trim()) return

        try {
            await addNewTask(boardId, group.id, task)
            showSuccessMsg('Task added')
        } catch (err) {
            showErrorMsg('Cannot add task')
        }
    }

    async function onRemoveTask(taskId) {
        try {
            await removeTask(boardId, group.id, taskId)
            showSuccessMsg('Task removed')
        } catch (err) {
            showErrorMsg('Cannot remove task')
            console.log(err);

        }
    }

    async function onUpdateTask(task) {
        const title = prompt('New title?', task.title)
        if (!title?.trim()) return

        const taskToSave = { ...task, title }

        try {
            await updateTask(boardId, group.id, taskToSave)
            showSuccessMsg(`Task updated (id: ${task.id})`)
        } catch (err) {
            showErrorMsg('Cannot update task')
        }
    }


    return (
        <article
    ref={ref}
    className={`group-preview ${isDropTarget ? 'drop-target' : ''}`}
    style={{ backgroundColor: group.style?.backgroundColor }}
>
            <div className="group-header">
                {isEditing ? (
                    <input
                        value={title}
                        onChange={ev => setTitle(ev.target.value)}
                        onBlur={onSaveTitle}
                        onKeyDown={ev => {
                            if (ev.key === 'Enter') ev.target.blur()
                        }}
                        autoFocus
                    />
                ) : (
                    <h3 onClick={() => setIsEditing(true)}>
                        {title}
                    </h3>
                )}

                <button
                    className="group-menu-btn"
                    popovertarget={`menu-${group.id}`}
                >
                    •••
                </button>

                <div
                    className="group-menu"
                    id={`menu-${group.id}`}
                    popover="auto"
                >
                    <header className="group-menu-header">
                        <h4>List actions</h4>

                        <button
                            popovertarget={`menu-${group.id}`}
                            popovertargetaction="hide"
                        >
                            ×
                        </button>
                    </header>

                    <div className="group-color-picker">
                        <h4>Change list color</h4>

                        <div className="group-colors">
                            {colors.map(color => (
                                <button
                                    key={color}
                                    className="group-color-btn"
                                    style={{ backgroundColor: color }}
                                    onClick={() => onUpdateGroup({
                                        ...group,
                                        style: {
                                            ...group.style,
                                            backgroundColor: color
                                        }
                                    })}
                                >
                                    {group.style?.backgroundColor === color && '✓'}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button
                        className="remove-color-btn"
                        onClick={() => onUpdateGroup({
                            ...group,
                            style: {
                                ...group.style,
                                backgroundColor: null
                            }
                        })}
                    >
                        Remove color
                    </button>

                    <hr />

                    <button
                        className="delete-group-btn"
                        onClick={() => onRemoveGroup(group.id)}
                    >
                        Delete list
                    </button>
                    <button className="add-task-btn" onClick={onAddTask}>Add Card</button>
                </div>

            </div>

            <TaskList
                tasks={group.tasks}
                groupId={group.id}
                onRemoveTask={onRemoveTask}
                onUpdateTask={onUpdateTask}
            />

            <button className="add-task-btn" onClick={onAddTask}>
                + Add a card
            </button>
        </article>
    )
}