import { useNavigate, useParams } from 'react-router-dom'
import { useRef } from 'react'
import { useDndMonitor } from '@dnd-kit/core'
import { useSelector } from 'react-redux'
import { UserAvatar } from './UserAvatar'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export function TaskPreview({ task, groupId, isEditing, onSaveTitle }) {

    const { boardId } = useParams()
    const board = useSelector(storeState => storeState.boardModule.board)
    const navigate = useNavigate()
    const wasDragging = useRef(false)

    useDndMonitor({
        onDragStart() {
            wasDragging.current = true
        }
    })

    const taskLabels = board.labels.filter(label =>
        task.labelIds.includes(label.id)
    )

    const taskMembers = board.members.filter(member =>
        task.memberIds.includes(member._id)
    )

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: task.id,
        disabled: isEditing,
        data: {
            type: 'task',
            groupId
        }
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1
    }

    function onOpenTask() {
        if (wasDragging.current) return

        navigate(`/board/${boardId}/${groupId}/${task.id}`)
    }

    return (
        <article
            className="task-preview"
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
        >
            <div
                className="task-content"
                onPointerDown={() => {
                    wasDragging.current = false
                }}
                onClick={onOpenTask}
            >
                {taskLabels.length > 0 && (
                    <div className="task-preview-labels">
                        {taskLabels.map(label => (
                            <span
                                key={label.id}
                                style={{ backgroundColor: label.color }}
                            >
                                {label.title}
                            </span>
                        ))}
                    </div>
                )}

                {isEditing ? (
                    <input
                        className="task-title-input"
                        type="text"
                        defaultValue={task.title}
                        onClick={ev => ev.stopPropagation()}
                        onPointerDown={ev => ev.stopPropagation()}
                        onBlur={ev => onSaveTitle(task, ev.target.value)}
                        onKeyDown={ev => {
                            ev.stopPropagation()

                            if (ev.key === 'Enter') {
                                ev.target.blur()
                            }

                            if (ev.key === 'Escape') {
                                ev.target.value = task.title
                                ev.target.blur()
                            }
                        }}
                        autoFocus
                    />
                ) : (
                    task.title
                )}
                
                {(task.dueDate || taskMembers.length > 0) && (
                    <div className="task-preview-footer">

                        {task.dueDate && (
                            <div className="task-preview-date">
                                <img
                                    src="/img/calendar.svg"
                                    alt="Due date"
                                />

                                {new Date(task.dueDate).toLocaleDateString('en-GB', {
                                    day: 'numeric',
                                    month: 'short'
                                })}
                            </div>
                        )}

                        {taskMembers.length > 0 && (
                            <div className="task-preview-members">
                                {taskMembers.map(member => (
                                    <UserAvatar
                                        key={member._id}
                                        user={member}
                                    />
                                ))}
                            </div>
                        )}

                    </div>
                )}

            </div>
        </article>
    )
}