import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { UserAvatar } from './UserAvatar'

export function TaskPreview({ task, groupId }) {

    const { boardId } = useParams()
    const board = useSelector(storeState => storeState.boardModule.board)

    const taskLabels = board.labels.filter(label =>
        task.labelIds.includes(label.id)
    )

    const taskMembers = board.members.filter(member =>
        task.memberIds.includes(member._id)
    )

    return (
        <article className="task-preview">
            <Link to={`/board/${boardId}/${groupId}/${task.id}`}>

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

            </Link>
        </article>
    )
}