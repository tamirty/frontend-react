import { useParams } from 'react-router'
import '../assets/styles/cmps/board/TaskDetails.css'


export function TaskDetails( task ) {

    const { taskID } = useParams()
    const task = useSelector(storeState => storeState.boardModule.board.groups.tasks.task)
    return (
        <dialog className="task-details" ref= { task }>            
            <div className="task-header">
                <button>X</button>
            </div>
                <div className="task-main">
                    <h3> {task.title}</h3>
                    <div> {task.labels} </div>
                    <div> {task.assignedMembers} </div>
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