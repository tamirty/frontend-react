import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'

import { boardService } from '../services/board'
import { TaskList } from './TaskList'
import { addNewTask, removeTask, updateTask } from '../store/actions/task.actions'

export function GroupPreview({ group, onUpdateGroup }) {
    const { boardId } = useParams()

    const [isEditing, setIsEditing] = useState(false)
    const [title, setTitle] = useState(group.title)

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
        <article className="group-preview">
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