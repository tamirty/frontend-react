import { useState } from 'react'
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
            ref={setNodeRef}
            className={`group-preview ${isOver ? 'drag-over' : ''}`}
            style={style}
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