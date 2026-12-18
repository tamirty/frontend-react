import { httpService } from '../http.service'
import { makeId } from '../util.service'

export const boardService = {
    query,
    getById,
    save,
    remove,
    addBoardMsg,
    addGroup,
    updateGroup,
    removeGroup,
    addTask,
    updateTask,
    removeTask,
    addLabel,
    updateLabel,
    removeLabel,
}

async function query(filterBy = { txt: '' }) {
    return httpService.get(`board`, filterBy)
}

function getById(boardId) {
    return httpService.get(`board/${boardId}`)
}

async function remove(boardId) {
    return httpService.delete(`board/${boardId}`)
}
async function save(board) {
    var savedBoard
    if (board._id) {
        savedBoard = await httpService.put(`board/${board._id}`, board)
    } else {
        savedBoard = await httpService.post('board', board)
    }
    return savedBoard
}

async function addBoardMsg(boardId, txt) {
    const savedMsg = await httpService.post(`board/${boardId}/msg`, { txt })
    return savedMsg
}

async function addGroup(boardId, group) {
    const board = await getById(boardId)

    board.groups.push(group)

    return save(board)
}

async function updateGroup(boardId, groupToSave) {
    const board = await getById(boardId)

    const group = board.groups.find(
        group => group.id === groupToSave.id
    )

    if (!group) throw new Error('Group not found')

    group.title = groupToSave.title ?? group.title
    group.style = groupToSave.style ?? group.style

    return save(board)
}

async function removeGroup(boardId, groupId) {
    const board = await getById(boardId)

    const groupIdx = board.groups.findIndex(
        group => group.id === groupId
    )

    if (groupIdx === -1) throw new Error('Group not found')

    board.groups.splice(groupIdx, 1)

    return save(board)
}

async function addTask(boardId, groupId, task) {
    const board = await getById(boardId)

    const group = board.groups.find(group => group.id === groupId)

    if (!group) throw new Error('Group not found')

    group.tasks.unshift(task)

    return save(board)
}

async function updateTask(boardId, groupId, taskToSave) {
    const board = await getById(boardId)

    const group = board.groups.find(group => group.id === groupId)

    if (!group) throw new Error('Group not found')

    const taskIdx = group.tasks.findIndex(
        task => task.id === taskToSave.id
    )

    if (taskIdx === -1) throw new Error('Task not found')

    group.tasks[taskIdx] = {
        ...group.tasks[taskIdx],
        ...taskToSave
    }

    return save(board)
}

async function removeTask(boardId, groupId, taskId) {
    const board = await getById(boardId)

    const group = board.groups.find(group => group.id === groupId)

    if (!group) throw new Error('Group not found')

    const taskIdx = group.tasks.findIndex(
        task => task.id === taskId
    )

    if (taskIdx === -1) throw new Error('Task not found')

    group.tasks.splice(taskIdx, 1)

    return save(board)
}

async function addLabel(boardId, label) {
    const board = await getById(boardId)

    if (!board.labels) board.labels = []

    const newLabel = {
        ...label,
        id: label.id || makeId()
    }

    board.labels.push(newLabel)

    return save(board)
}

async function updateLabel(boardId, labelToSave) {
    const board = await getById(boardId)

    const label = board.labels?.find(
        label => label.id === labelToSave.id
    )

    if (!label) throw new Error('Label not found')

    label.title = labelToSave.title ?? label.title
    label.color = labelToSave.color ?? label.color

    return save(board)
}

async function removeLabel(boardId, labelId) {
    const board = await getById(boardId)

    board.labels = (board.labels || []).filter(
        label => label.id !== labelId
    )

    board.groups?.forEach(group => {
        group.tasks?.forEach(task => {
            task.labelIds = (task.labelIds || []).filter(
                id => id !== labelId
            )
        })
    })

    return save(board)
}