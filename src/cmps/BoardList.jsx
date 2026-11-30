import { BoardPreview } from './BoardPreview'

export function BoardList({
    boards,
    onRemoveBoard,
    onUpdateBoard,
    onAddBoard
}) {
    return (
        <ul className="board-list">

            {boards.map(board =>
                <li key={board._id}>

                    <BoardPreview board={board} />

                    <div className="actions">
                        <button onClick={() => onUpdateBoard(board)}>
                            Edit
                        </button>

                        <button onClick={() => onRemoveBoard(board._id)}>
                            ×
                        </button>
                    </div>

                </li>
            )}

            <li className="create-board">
                <button onClick={onAddBoard}>
                    Create new board
                </button>
            </li>

        </ul>
    )
}