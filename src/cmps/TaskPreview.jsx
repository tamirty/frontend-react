import { useNavigate, useParams } from 'react-router-dom'
import { useRef } from 'react'
import { useDndMonitor } from '@dnd-kit/core'
import { useSelector } from 'react-redux'
import { UserAvatar } from './UserAvatar'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export function TaskPreview({ task, groupId }) {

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

                {task.title}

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
        </article>
    )
}