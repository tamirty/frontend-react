import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'


export function TaskDetails() {
    const { boardId, groupId, taskId } = useParams()
    const navigate = useNavigate()

    const board = useSelector(storeState => storeState.boardModule.board)

    const group = board?.groups.find(group => group.id === groupId)
    const task = group?.tasks.find(task => task.id === taskId)

    if (!task) return <div>Task not found</div>

    const taskLabels = (board.labels || []).filter(label =>
        task.labelIds?.includes(label.id)
    )

    const taskMembers = (board.members || []).filter(member =>
        task.memberIds?.includes(member._id)
    )

    return (<dialog className="task-details" open>

        <div className="task-header">
            <h3 className="task-group-title" style={{ backgroundColor: group.style?.backgroundColor }}>{group.title}</h3>
            <button onClick={() => navigate(`/board/${boardId}`)}>X</button>
        </div>
        <hr />
        <h2>{task.title}</h2>


        <div className="task-main">

            <div className="task-info">

                <div className="task-info-item">
                    <h4>Labels</h4>
                    <div className="task-labels">
                        {taskLabels.map(label => (
                            <span
                                key={label.id}
                                style={{ backgroundColor: label.color }}
                            >
                                {label.title}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="task-info-item">
                    <h4>Members</h4>
                    <div className="task-members">
                        {taskMembers.map(member => (
                            <span key={member._id}>
                                {member.fullname}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="task-info-item">
                    <h4>Status & Priority</h4>
                    <div className="task-status-priority">
                        <div>
                            <span>Status</span>
                            <p>{task.status || 'Not set'}</p>
                        </div>

                        <div>
                            <span>Priority</span>
                            <p>{task.priority || 'Not set'}</p>
                        </div>
                    </div>
                </div>

                <div className="task-info-item">
                    <h4>Due Date</h4>
                    <p>
                        {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString('he-IL')
                            : 'No due date'}
                    </p>
                </div>

            </div>

            <div className="task-description">
                <h4>Description</h4>
                <p>{task.description || 'No description yet'}</p>
            </div>

        </div>

        <div className="task-activity">
            <h4>Activity</h4>
            <div className="activity-item">
                <span className="activity-member">David Cohen</span>
                <p>Created this task</p>
            </div>
        </div>

    </dialog>
    )
}