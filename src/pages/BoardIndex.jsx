import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

import { loadBoards, addBoard, updateBoard, removeBoard, addBoardMsg } from '../store/actions/board.actions'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { boardService } from '../services/board/'
import { userService } from '../services/user'

import { BoardPreview } from '../cmps/BoardPreview'
import { BoardList } from '../cmps/BoardList'
import { BoardFilter } from '../cmps/BoardFilter'
import { BoardCreate } from '../cmps/BoardCreate'

export function BoardIndex() {

    const [filterBy, setFilterBy] = useState(boardService.getDefaultFilter())
    const [isBoardFormOpen, setIsBoardFormOpen] = useState(false)
    const [boardToEdit, setBoardToEdit] = useState(null)
    const boards = useSelector(storeState => storeState.boardModule.boards)

    useEffect(() => {
        loadBoards(filterBy)
    }, [filterBy])

    function onOpenBoardCreate() {
        setBoardToEdit(null)
        setIsBoardFormOpen(true)
    }

    function onOpenBoardEdit(board) {
        setBoardToEdit(board)
        setIsBoardFormOpen(true)
    }

    async function onRemoveBoard(boardId) {
        try {
            await removeBoard(boardId)
            showSuccessMsg('Board removed')
        } catch (err) {
            showErrorMsg('Cannot remove board')
        }
    }

    async function onAddBoard(title, color) {
        const board = boardService.getEmptyBoard()

        board.title = title
        board.style.backgroundColor = color

        if (!board.title) return

        try {
            const savedBoard = await addBoard(board)
            showSuccessMsg(`Board added (id: ${savedBoard._id})`)
        } catch (err) {
            showErrorMsg('Cannot add board')
            throw err
        }
    }

    async function onUpdateBoard(title, color) {
        if (!title?.trim()) return

        const boardToSave = {
            ...boardToEdit,
            title,
            style: {
                ...boardToEdit.style,
                backgroundColor: color
            }
        }

        try {
            const savedBoard = await updateBoard(boardToSave)
            showSuccessMsg(`Board updated, new title: ${savedBoard.title}`)
        } catch (err) {
            showErrorMsg('Cannot update board')
        }
    }

    async function onToggleStarred(board) {
        const boardToSave = { ...board, isStarred: !board.isStarred }
        try {
            const savedBoard = await updateBoard(boardToSave)
            showSuccessMsg(`Board ${savedBoard.title} updated`)
        } catch (err) {
            showErrorMsg('Cannot update board')
        }
    }

    const templateBoards = boards.slice(0, 4)
    const popularBoards = boards.slice(4, 8)

    return (

        <section className="board-index">

            <BoardFilter
                filterBy={filterBy}
                setFilterBy={setFilterBy}
            />

            <section className="featured-section">
                <h2>Templates</h2>

                <ul className="board-list">
                    {templateBoards.map(board =>
                        <li key={board._id}>
                            <BoardPreview board={board} />
                        </li>
                    )}
                </ul>
            </section>

            <section className="featured-section">
                <h2>Popular boards</h2>

                <ul className="board-list">
                    {popularBoards.map(board =>
                        <li key={board._id}>
                            <BoardPreview board={board} />
                        </li>
                    )}
                </ul>
            </section>

            <h2 className="workspace-heading">
                YOUR WORKSPACES
            </h2>

            <header className="workspace-header">

                <img src="/img/trelloading.webp" alt="Trelloading" />
                <h2>Trelloading Workspace</h2>


            </header>

            <BoardList
                boards={boards}
                onRemoveBoard={onRemoveBoard}
                onOpenBoardEdit={onOpenBoardEdit}
                onOpenBoardCreate={onOpenBoardCreate}
                onToggleStarred={onToggleStarred}
            />

            {isBoardFormOpen && (
                <BoardCreate
                    boardToEdit={boardToEdit}
                    onSaveBoard={boardToEdit ? onUpdateBoard : onAddBoard}
                    onClose={() => setIsBoardFormOpen(false)}
                />
            )}
        </section>
    )
}