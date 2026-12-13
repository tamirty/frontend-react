import { Link } from 'react-router-dom'

export function BoardPreview({ board }) {
    return (
        <Link className="board-link" to={`/board/${board._id}`}>
            <article className="board-preview">

                <div
                    className="board-cover"
                    style={{ background: board.style?.backgroundColor }}
                ></div>

                <div className="board-info">
                    {board.title}
                </div>

            </article>
        </Link>
    )
}