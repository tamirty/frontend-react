import { BoardPreview } from './BoardPreview'

export function BoardList({
    boards,
    onRemoveBoard,
    onOpenBoardEdit,
    onOpenBoardCreate,
    onToggleStarred
}) {

    const sortedBoards = [...boards].sort((a, b) => b.isStarred - a.isStarred)

    return (
        <ul className="board-list">

            {sortedBoards.map(board =>
                <li key={board._id}>

                    <BoardPreview board={board} />

                    <button className="star-btn" onClick={() => onToggleStarred(board)}>
                        {board.isStarred ? '✭' : '✩'}
                    </button>

                    <div className="actions">
                        <button onClick={() => onOpenBoardEdit(board)}>
                            <img src="/img/square-pen.svg" alt="Edit board" />
                        </button>
                        <button onClick={() => onRemoveBoard(board._id)}>
                            <img src="/img/trash.svg" alt="Delete board" />
                        </button>

                    </div>

                </li>
            )}

            <li className="create-board">
                <button onClick={onOpenBoardCreate}>
                    Create new board
                </button>
            </li>

        </ul>
    )
}