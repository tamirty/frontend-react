import { useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'

import { boardService } from '../services/board'
import { TaskList } from './TaskList'
import { addNewTask, removeTask, updateTask } from '../store/actions/task.actions'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export function GroupPreview({ group, onUpdateGroup, onRemoveGroup }) {
    const { boardId } = useParams()

    const [isEditing, setIsEditing] = useState(false)
    const [title, setTitle] = useState(group.title)
    const [isAddingTask, setIsAddingTask] = useState(false)
    const [taskTitle, setTaskTitle] = useState('')
    const [isSavingTask, setIsSavingTask] = useState(false)

    const taskInputRef = useRef(null)
    const colors = boardService.getGroupColors()

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
        isOver
    } = useSortable({
        id: group.id,
        data: {
            type: 'group',
            groupId: group.id
        }
    })

    const style = {
        backgroundColor: group.style?.backgroundColor,
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        position: 'relative',
        zIndex: isDragging ? 10 : undefined
    }

    function onSaveTitle() {
        setIsEditing(false)

        if (!title.trim() || title === group.title) {
            setTitle(group.title)
            return
        }
        onUpdateGroup({ ...group, title })
    }

    async function onAddTask(ev) {
        ev.preventDefault()

        if (!taskTitle.trim() || isSavingTask) return

        const task = boardService.getEmptyTask()
        task.title = taskTitle.trim()

        try {
            setIsSavingTask(true)

            await addNewTask(boardId, group.id, task)

            setTaskTitle('')
            setIsAddingTask(false)

            showSuccessMsg('Task added')
        } catch (err) {
            showErrorMsg('Cannot add task')
        } finally {
            setIsSavingTask(false)
        }
    }

    function onCancelAddTask() {
        if (isSavingTask) return

        setTaskTitle('')
        setIsAddingTask(false)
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

    async function onUpdateTask(taskToSave) {
        try {
            await updateTask(boardId, group.id, taskToSave)
            showSuccessMsg(`Task updated (id: ${task.id})`)
        } catch (err) {
            showErrorMsg('Cannot update task')
        }
    }

    return (
        <article
            ref={setNodeRef}
            className={`group-preview ${isOver ? 'drag-over' : ''}`}
            style={{
                backgroundColor: group.style?.backgroundColor,
                color: group.style?.backgroundColor ? '#ffffff' : '#2c2e2f'
            }}
            {...attributes}
            onPointerDown={ev => {
                if (ev.target.closest(
                    'button, input, textarea, .task-list, .group-menu, h3'
                )) return

                listeners?.onPointerDown?.(ev)
            }}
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
                    <button
                        className="add-task-btn"
                        popovertarget={`menu-${group.id}`}
                        popovertargetaction="hide"
                        onClick={() => setIsAddingTask(true)}
                    >
                        Add Card
                    </button>

                </div>

            </div>

            <TaskList
                tasks={group.tasks}
                groupId={group.id}
                onRemoveTask={onRemoveTask}
                onUpdateTask={onUpdateTask}
            />

            {isAddingTask ? (
                <form
                    className="add-task-form"
                    onSubmit={onAddTask}
                    onPointerDown={ev => ev.stopPropagation()}
                    onKeyDown={ev => {
                        ev.stopPropagation()

                        if (ev.key === 'Escape') {
                            onCancelAddTask()
                        }
                    }}
                >
                    <textarea
                        ref={taskInputRef}
                        placeholder="Enter a title for this card..."
                        value={taskTitle}
                        onChange={ev => setTaskTitle(ev.target.value)}
                        onKeyDown={ev => {
                            if (ev.key === 'Enter' && !ev.shiftKey) {
                                ev.preventDefault()
                                ev.currentTarget.form.requestSubmit()
                            }
                        }}
                        readOnly={isSavingTask}
                        autoFocus
                    />

                    <div className="add-task-actions">
                        <button
                            type="submit"
                            disabled={isSavingTask || !taskTitle.trim()}
                        >
                            Add card
                        </button>

                        <button
                            type="button"
                            onClick={onCancelAddTask}
                            aria-label="Cancel adding card"
                        >
                            ×
                        </button>
                    </div>
                </form>
            ) : (
                <button
                    className="add-task-btn"
                    onPointerDown={ev => ev.stopPropagation()}
                    onClick={() => setIsAddingTask(true)}
                >
                    + Add a card
                </button>
            )}
        </article>
    )
}