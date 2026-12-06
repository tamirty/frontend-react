import { Link, useParams } from 'react-router-dom'

export function TaskPreview({ task, groupId }) {
    const { boardId } = useParams()

    return (
        <article className="task-preview">
            <Link to={`/board/${boardId}/${groupId}/${task.id}`}>
                {task.title}
            </Link>
        </article>
    )
}