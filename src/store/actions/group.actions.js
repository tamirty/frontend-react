import { UPDATE_BOARD } from '../reducers/board.reducer'
import { boardService } from '../../services/board'
import { store } from '../store'

export async function addNewGroup(boardId, group) {
    try {
        const savedBoard = await boardService.addGroup(boardId, group)
        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot add group', err)
        throw err
    }
}

export async function removeGroup(boardId, groupId) {
    try {
        const savedBoard = await boardService.removeGroup(boardId, groupId)
        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot remove group', err)
        throw err
    }
}

export async function updateGroup(boardId, groupToSave) {
    try {
        const savedBoard = await boardService.updateGroup(boardId, groupToSave)
        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot remove group', err)
        throw err
    }
}