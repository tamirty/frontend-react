import { UPDATE_BOARD } from '../reducers/board.reducer'
import { boardService } from '../../services/board'
import { store } from '../store'

export async function addNewTask(boardId, groupId, task) {
    try {
        const savedBoard = await boardService.addTask(boardId, groupId, task)
        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot add task', err)
        throw err
    }
}

export async function removeTask(boardId, groupId, taskId) {
    try {
        const savedBoard = await boardService.removeTask(boardId, groupId, taskId)
        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot remove task', err)
        throw err
    }
}

export async function updateTask(boardId, groupId, taskToSave) {
    try {
        const savedBoard = await boardService.updateTask(boardId, groupId, taskToSave)
        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot update task', err)
        throw err
    }
}

export async function moveTask(boardId, sourceGroupId, targetGroupId, taskId, targetIndex) {
    try {
        const savedBoard = await boardService.moveTask(
            boardId,
            sourceGroupId,
            targetGroupId,
            taskId,
            targetIndex
        )

        store.dispatch({ type: UPDATE_BOARD, board: savedBoard })
        return savedBoard
    } catch (err) {
        console.log('Cannot move task', err)
        throw err
    }
}
