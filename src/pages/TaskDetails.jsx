import { useSelector } from 'react-redux'
import { useParams } from 'react-router'
import '../assets/styles/cmps/board/TaskDetails.css'


export function TaskDetails() {


    const board = useSelector(storeState => storeState.boardModule.board)
    const { taskId } = useParams()
    const task = board?.groups
        ?.flatMap(group => group.tasks || [])
        .find(task => task.id === taskId)
    if (!task) return <div>Loading task...</div>
    const taskLabels = board.labels.filter(label =>
        task.labelIds.includes(label.id)

    )
    const taskMembers = board.members.filter(member =>
        task.memberIds.includes(member._id)
    )
    console.log('Task:', task)
    console.log('Labels:', taskLabels)
    console.log('Members:', taskMembers)
    return (
        <dialog className="task-details" open>
            <div className="task-header">
                <button>X</button>
            </div>
            <div className="task-main">
                <h3> {task.title}</h3>
                <div>
                    {taskLabels.map(label => (
                        <span
                            key={label.id}
                            style={{ backgroundColor: label.color }}
                        >
                            {label.title}
                        </span>
                    ))}
                </div>
                <div>
                    {taskMembers.map(member => (
                        <span key={member._id}>{member.fullname}</span>
                    ))}
                </div>
                <p>{task.description || 'No description yet'}</p>
            </div >
            <div className="task-activity"></div>
        </dialog >
    )
}


// return (
//     <section className="task-description">
//         <h3>Description</h3>
//         <p>{task.description || 'No description yet'}</p>
//     </section>
// )