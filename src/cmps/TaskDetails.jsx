import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useState, useEffect } from 'react'

import { TaskLabelPicker } from './TaskLabelPicker'
import { updateTask } from '../store/actions/task.actions'
import { addLabel, updateLabel, removeLabel } from '../store/actions/label.actions'
import { UserAvatar } from './UserAvatar'
import { TaskMemberPicker } from './TaskMemberPicker'
import { showErrorMsg } from '../services/event-bus.service'

export function TaskDetails() {
    const { boardId, groupId, taskId } = useParams()
    const navigate = useNavigate()

    const board = useSelector(storeState => storeState.boardModule.board)

    const group = board?.groups.find(group => group.id === groupId)
    const task = group?.tasks.find(task => task.id === taskId)

    const [title, setTitle] = useState(task?.title || '')
    const [isEditingTitle, setIsEditingTitle] = useState(false)

    useEffect(() => {
        setTitle(task?.title || '')
    }, [task?.title, taskId])

    const [isEditingDescription, setIsEditingDescription] = useState(false)
    const [description, setDescription] = useState('')

    if (!task) return <div>Task not found</div>

    const taskLabels = board.labels.filter(label =>
        task.labelIds.includes(label.id))

    const taskMembers = (board.members || []).filter(member =>
        task.memberIds?.includes(member._id)
    )

    async function onToggleLabel(labelId) {

        const labelIds = task.labelIds.includes(labelId)
            ? task.labelIds.filter(id => id !== labelId)
            : [...task.labelIds, labelId]

        const taskToSave = { ...task, labelIds }

        await updateTask(boardId, groupId, taskToSave)
    }

    async function onToggleMember(memberId) {

        const memberIds = task.memberIds.includes(memberId)
            ? task.memberIds.filter(id => id !== memberId)
            : [...task.memberIds, memberId]

        const taskToSave = { ...task, memberIds }

        await updateTask(boardId, groupId, taskToSave)
    }

    async function onUpdateDueDate({ target }) {

        const dueDate = target.value
            ? new Date(target.value).getTime()
            : null

        const taskToSave = { ...task, dueDate }

        await updateTask(boardId, groupId, taskToSave)
    }

    async function onAddLabel(label) {
        await addLabel(boardId, label)
    }

    async function onUpdateLabel(label) {
        await updateLabel(boardId, label)
    }

    async function onRemoveLabel(labelId) {
        await removeLabel(boardId, labelId)
    }

    function handleTitleChange({ target }) {
        setTitle(target.value)
    }

    async function onSaveTitle() {
        setIsEditingTitle(false)

        if (!title.trim() || title === task.title) {
            setTitle(task.title)
            return
        }

        const taskToSave = { ...task, title: title.trim() }

        try {
            await updateTask(boardId, groupId, taskToSave)
        } catch (err) {
            setTitle(task.title)
            console.log('Cannot update task title', err)
        }
    }

    function onEditDescription() {
        setDescription(task.description || '')
        setIsEditingDescription(true)
    }

    async function onSaveDescription() {
        const taskToSave = { ...task, description }

        try {
            await updateTask(boardId, groupId, taskToSave)
            setIsEditingDescription(false)
        } catch (err) {
            showErrorMsg('Cannot update description')
        }
    }

    return (
        <dialog className="task-details" open>

            <header className="task-header">
                <h3
                    className="task-group-title"
                    style={{ backgroundColor: group.style?.backgroundColor }}
                >
                    {group.title}
                </h3>

                <button onClick={() => navigate(`/board/${boardId}`)}>
                    ×
                </button>
            </header>

            <div className="task-layout">

                <div className="task-main">

                    {isEditingTitle ? (
                        <input
                            className="task-title-input"
                            value={title}
                            onChange={handleTitleChange}
                            onBlur={onSaveTitle}
                            onKeyDown={ev => {
                                if (ev.key === 'Enter') ev.target.blur()
                            }}
                            autoFocus
                        />
                    ) : (
                        <h2
                            className="task-title"
                            onClick={() => setIsEditingTitle(true)}
                        >
                            {title}
                        </h2>
                    )}

                    <div className="task-info">

                        <div className="task-info-item">
                            <h4>Members</h4>

                            <div className="task-members">
                                {taskMembers.map(member => (
                                    <UserAvatar
                                        key={member._id}
                                        user={member}
                                    />
                                ))}

                                <TaskMemberPicker
                                    members={board.members}
                                    memberIds={task.memberIds}
                                    onToggleMember={onToggleMember}
                                />
                            </div>
                        </div>

                        <div className="task-info-item">
                            <h4>Labels</h4>

                            <div className="task-labels">
                                {taskLabels.map(label => (
                                    <button
                                        key={label.id}
                                        className="task-label-btn"
                                        style={{ backgroundColor: label.color }}
                                        popovertarget="task-label-menu"
                                    >
                                        {label.title}
                                    </button>
                                ))}

                                <TaskLabelPicker
                                    labels={board.labels}
                                    labelIds={task.labelIds}
                                    onToggleLabel={onToggleLabel}
                                    onAddLabel={onAddLabel}
                                    onUpdateLabel={onUpdateLabel}
                                    onRemoveLabel={onRemoveLabel}
                                />
                            </div>
                        </div>

                        {/* <div className="task-info-item">
                            <h4>Status</h4>
                            <p>{task.status || 'Not set'}</p>
                        </div>

                        <div className="task-info-item">
                            <h4>Priority</h4>
                            <p>{task.priority || 'Not set'}</p>
                        </div> */}

                        <div className="task-info-item">
                            <h4>Due date</h4>

                            <input
                                className="task-due-date"
                                type="date"
                                value={task.dueDate
                                    ? new Date(task.dueDate).toISOString().split('T')[0]
                                    : ''}
                                onChange={onUpdateDueDate}
                            />
                        </div>

                    </div>

                    <div className="task-description">
                        <h4>Description</h4>

                        {isEditingDescription ? (
                            <div className="description-editor">
                                <textarea
                                    value={description}
                                    onChange={ev => setDescription(ev.target.value)}
                                    onKeyDown={ev => {
                                        if (ev.key === 'Escape') {
                                            setIsEditingDescription(false)
                                        }
                                    }}
                                    placeholder="Add a more detailed description..."
                                    autoFocus
                                />

                                <div className="description-actions">
                                    <button
                                        className="save-description-btn"
                                        onClick={onSaveDescription}
                                    >
                                        Save
                                    </button>

                                    <button
                                        className="cancel-description-btn"
                                        onClick={() => setIsEditingDescription(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                className="description-preview"
                                onClick={onEditDescription}
                            >
                                {task.description || 'Add a more detailed description...'}
                            </button>
                        )}
                    </div>

                </div>

                {/* <aside className="task-activity"> */}

                    {/* <h4>Comments and activity</h4>

                    <textarea
                        className="task-comment-input"
                        placeholder="Write a comment..."
                    /> */}

                    {/* <div className="activity-item">
                        <div>
                            <span className="activity-member">
                                {task.byMember?.fullname}
                            </span>
                            <p>Created this task</p>
                        </div>
                    </div>

                </aside> */}

            </div>

        </dialog>
    )
}