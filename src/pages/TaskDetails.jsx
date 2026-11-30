import '../assets/styles/cmps/board/TaskDetails.css'

export function TaskDetails( task ) {

    return (
        <dialog className="task-details" ref={dialog}>
            < Link to={`/board/${boardId}`}>
                <button>X</button>
            </Link >
            <h1>Task Details</h1>
            {
                task &&
                <div>
                    <h3> {task.title}</h3>
                    <div className="cmps-container">
                        {cmps.map((cmp, idx) => <DynamicCmp cmp={cmp} key={idx} />)}
                    </div>
                </div >}
        </dialog >
    )
}

    // return (
    //     <section className="task-description">
    //         <h3>Description</h3>
    //         <p>{task.description || 'No description yet'}</p>
    //     </section>
    // )