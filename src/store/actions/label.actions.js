import { store } from '../store'
import { UPDATE_BOARD } from '../reducers/board.reducer'
import { boardService } from '../../services/board'

export async function addLabel(boardId, label) {
    const savedBoard = await boardService.addLabel(boardId, label)

    store.dispatch({ type: UPDATE_BOARD, board: savedBoard })

    return savedBoard
}

export async function updateLabel(boardId, labelToSave) {
    const savedBoard = await boardService.updateLabel(
        boardId, labelToSave
    )

    store.dispatch({ type: UPDATE_BOARD, board: savedBoard })

    return savedBoard
}

export async function removeLabel(boardId, labelId) {
    const savedBoard = await boardService.removeLabel(
        boardId, labelId
    )

    store.dispatch({ type: UPDATE_BOARD, board: savedBoard })

    return savedBoard
}