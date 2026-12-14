
import { storageService } from '../async-storage.service'
import { makeId } from '../util.service'
import { userService } from '../user'

const STORAGE_KEY = 'board'

_createDemoBoards()

export const boardService = {
    query,
    getById,
    save,
    remove,
    addBoardMsg,
    addGroup,
    removeGroup,
    updateGroup,
    addTask,
    removeTask,
    updateTask,
    moveTask,
    addLabel,
    updateLabel,
    removeLabel,
   
}
window.cs = boardService


async function query(filterBy = { txt: '' }) {
    var boards = await storageService.query(STORAGE_KEY)

    if (filterBy.txt) {
        const regex = new RegExp(filterBy.txt, 'i')
        boards = boards.filter(board => regex.test(board.title))
    }

    return boards
}

function getById(boardId) {
    return storageService.get(STORAGE_KEY, boardId)
}

async function remove(boardId) {
    // throw new Error('Nope')
    await storageService.remove(STORAGE_KEY, boardId)
}

async function save(board) {
    var savedBoard
    if (board._id) {
        savedBoard = await storageService.put(STORAGE_KEY, board)
    } else {
        const boardToSave = {
            ...board,
            createdBy: userService.getLoggedinUser(),
        }
        savedBoard = await storageService.post(STORAGE_KEY, boardToSave)
    }
    return savedBoard
}

async function addBoardMsg(boardId, txt) {
    // Later, this is all done by the backend
    const board = await getById(boardId)

    const msg = {
        id: makeId(),
        by: userService.getLoggedinUser(),
        txt
    }
    board.msgs.push(msg)
    await storageService.put(STORAGE_KEY, board)

    return msg
}

async function addGroup(boardId, group) {
    const board = await getById(boardId)

    board.groups.unshift(group)

    return save(board)
}

async function removeGroup(boardId, groupId) {
    const board = await getById(boardId)
    const groupIdx = board.groups.findIndex(group => group.id === groupId)
    if (groupIdx === -1) throw new Error('Group not found')

    board.groups.splice(groupIdx, 1)

    return save(board)
}

async function updateGroup(boardId, groupToSave) {
    const board = await getById(boardId)
    const groupIdx = board.groups.findIndex(group => group.id === groupToSave.id)
    if (groupIdx === -1) throw new Error('Group not found')

    board.groups[groupIdx] = {
        ...board.groups[groupIdx],
        ...groupToSave
    }

    return save(board)
}

async function addTask(boardId, groupId, task) {
    const board = await getById(boardId)
    const groupIdx = board.groups.findIndex(group => group.id === groupId)
    if (groupIdx === -1) throw new Error('Group not found')

    board.groups[groupIdx].tasks.push(task)

    return save(board)
}

async function removeTask(boardId, groupId, taskId) {
    const board = await getById(boardId)

    const groupIdx = board.groups.findIndex(group => group.id === groupId)
    if (groupIdx === -1) throw new Error('Group not found')

    const taskIdx = board.groups[groupIdx].tasks.findIndex(task => task.id === taskId)
    if (taskIdx === -1) throw new Error('Task not found')

    board.groups[groupIdx].tasks.splice(taskIdx, 1)

    return save(board)
}

async function updateTask(boardId, groupId, taskToSave) {
    const board = await getById(boardId)


    const groupIdx = board.groups.findIndex(group => group.id === groupId)
    if (groupIdx === -1) throw new Error('Group not found')

    const taskIdx = board.groups[groupIdx].tasks.findIndex(task => task.id === taskToSave.id)
    if (taskIdx === -1) throw new Error('Task not found')

    board.groups[groupIdx].tasks[taskIdx] = {
        ...board.groups[groupIdx].tasks[taskIdx],
        ...taskToSave
    }
    return save(board)
}

async function moveTask(boardId, sourceGroupId, targetGroupId, taskId, targetIndex) {
    const board = await getById(boardId)

    const sourceGroup = board.groups.find(group => group.id === sourceGroupId)
    const targetGroup = board.groups.find(group => group.id === targetGroupId)

    if (!sourceGroup || !targetGroup) throw new Error('Group not found')

    const taskIdx = sourceGroup.tasks.findIndex(task => task.id === taskId)
    if (taskIdx === -1) throw new Error('Task not found')

    const [task] = sourceGroup.tasks.splice(taskIdx, 1)

    targetGroup.tasks.splice(targetIndex, 0, task)

    return save(board)
}

async function addLabel(boardId, label) {
    const board = await getById(boardId)

    board.labels.push(label)

    return save(board)
}

async function updateLabel(boardId, labelToSave) {
    const board = await getById(boardId)

    const labelIdx = board.labels.findIndex(
        label => label.id === labelToSave.id
    )

    if (labelIdx === -1) throw new Error('Label not found')

    board.labels[labelIdx] = {
        ...board.labels[labelIdx],
        ...labelToSave
    }

    return save(board)
}

async function removeLabel(boardId, labelId) {
    const board = await getById(boardId)

    board.labels = board.labels.filter(
        label => label.id !== labelId
    )

    board.groups.forEach(group => {
        group.tasks.forEach(task => {
            task.labelIds = task.labelIds.filter(
                id => id !== labelId
            )
        })
    })

    return save(board)
}

async function _createDemoBoards() {
    const boards = await storageService.query(STORAGE_KEY)

    if (boards.length) return

    const demoBoards = [
        {
            _id: 'b101',
            title: 'Robot dev proj',
            isStarred: false,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g101',
                    title: 'To Do',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c101',
                            title: 'Replace logo',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: 1797897600000,
                            description: 'Replace the existing project logo',
                            memberIds: ['u101'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c102',
                            title: 'Add samples',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: 'Add sample content to the project',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g102',
                    title: 'In Progress',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c103',
                            title: 'Build homepage',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Build the main project homepage',
                            memberIds: ['u101', 'u102'],
                            labelIds: ['l101', 'l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
        },
        {
            _id: 'b102',
            title: 'Website project',
            isStarred: true,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' },
                { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g103',
                    title: 'To Do',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c104',
                            title: 'Create header',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Build the main header of the website',
                            memberIds: ['u106'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
        },
        {
            _id: 'b103',
            title: 'Mobile App Development',
            isStarred: true,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' },
                { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g104',
                    title: 'To Do',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c105',
                            title: 'Design login screen',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Design a mobile-friendly login screen',
                            memberIds: ['u106'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c106',
                            title: 'Create registration form',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: 'Create the user registration form',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c107',
                            title: 'Implement push notifications',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Support mobile push notifications',
                            memberIds: ['u102', 'u105'],
                            labelIds: ['l101', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g105',
                    title: 'In Progress',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c108',
                            title: 'Build navigation menu',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Create the main mobile navigation menu',
                            memberIds: ['u101'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c109',
                            title: 'Connect authentication API',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Connect login and signup to the backend',
                            memberIds: ['u102'],
                            labelIds: ['l101'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g106',
                    title: 'Done',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c110',
                            title: 'Initialize React Native project',
                            status: 'done',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Set up the initial mobile application',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c111',
                            title: 'Create GitHub repository',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
        },
        {
            _id: 'b104',
            title: 'Marketing Campaign',
            isStarred: false,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' },
                { _id: 'u104', fullname: 'David Wilson', imgUrl: '' },
                { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g107',
                    title: 'Ideas',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c112',
                            title: 'Plan social media campaign',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Prepare a social media campaign strategy',
                            memberIds: ['u103'],
                            labelIds: ['l105'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c113',
                            title: 'Research target audience',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Identify the main customer segments',
                            memberIds: ['u104'],
                            labelIds: ['l105'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c114',
                            title: 'Create promotional video',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g108',
                    title: 'In Progress',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c115',
                            title: 'Design Instagram posts',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: 1797897600000,
                            description: 'Prepare visual content for Instagram',
                            memberIds: ['u103', 'u106'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c116',
                            title: 'Write newsletter content',
                            status: 'in-progress',
                            priority: 'low',
                            dueDate: null,
                            description: 'Prepare the monthly newsletter',
                            memberIds: ['u104'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g109',
                    title: 'Published',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c117',
                            title: 'Launch company Facebook page',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
        },
        {
            _id: 'b105',
            title: 'E-Commerce Platform',
            isStarred: true,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' },
                { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' },
                { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g110',
                    title: 'Backlog',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c118',
                            title: 'Add product reviews',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Allow customers to review products',
                            memberIds: ['u101'],
                            labelIds: ['l101'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c119',
                            title: 'Implement discount codes',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Allow customers to apply discount codes',
                            memberIds: ['u102', 'u105'],
                            labelIds: ['l101', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c120',
                            title: 'Create wishlist functionality',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c121',
                            title: 'Add order history page',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g111',
                    title: 'To Do',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c122',
                            title: 'Build product details page',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Display product images and information',
                            memberIds: ['u106'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        },
                        {
                            id: 'c123',
                            title: 'Create shopping cart',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Allow users to add and remove products',
                            memberIds: ['u101'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g112',
                    title: 'In Progress',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c124',
                            title: 'Implement product search',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Support searching and filtering products',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c125',
                            title: 'Connect payment gateway',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Integrate the payment provider',
                            memberIds: ['u102', 'u105'],
                            labelIds: ['l101', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g113',
                    title: 'Testing',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c126',
                            title: 'Test checkout process',
                            status: 'testing',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Test the complete checkout flow',
                            memberIds: ['u105'],
                            labelIds: ['l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g114',
                    title: 'Done',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c127',
                            title: 'Create product database',
                            status: 'done',
                            priority: 'high',
                            dueDate: null,
                            description: 'Create the initial product collection',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c128',
                            title: 'Configure backend server',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
        },
        {
            _id: 'b106',
            title: 'Personal Tasks',
            isStarred: false,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u104', fullname: 'David Wilson', imgUrl: '' },
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g115',
                    title: 'This Week',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c129',
                            title: 'Organize computer files',
                            status: 'todo',
                            priority: 'low',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        },
                        {
                            id: 'c130',
                            title: 'Finish JavaScript course',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Complete the remaining JavaScript lessons',
                            memberIds: ['u104'],
                            labelIds: ['l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        },
                        {
                            id: 'c131',
                            title: 'Update personal portfolio',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Add recent projects to the portfolio',
                            memberIds: ['u104', 'u101'],
                            labelIds: ['l106'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g116',
                    title: 'Next Week',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c132',
                            title: 'Start TypeScript course',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        },
                        {
                            id: 'c133',
                            title: 'Read React documentation',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Review React hooks and component patterns',
                            memberIds: ['u104'],
                            labelIds: ['l105'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g117',
                    title: 'Completed',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c134',
                            title: 'Organize GitHub repositories',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
        },
        {
            _id: 'b107',
            title: 'Software Bug Tracking',
            isStarred: false,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' },
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g118',
                    title: 'Reported',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c135',
                            title: 'Login button not responding',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Clicking the login button does not submit the form',
                            memberIds: ['u105', 'u102'],
                            labelIds: ['l102', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
                        },
                        {
                            id: 'c136',
                            title: 'Incorrect date formatting',
                            status: 'todo',
                            priority: 'low',
                            dueDate: null,
                            description: 'Dates are displayed in an incorrect format',
                            memberIds: ['u104'],
                            labelIds: ['l102'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
                        },
                        {
                            id: 'c137',
                            title: 'Search results not updating',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Search results remain unchanged after filtering',
                            memberIds: [],
                            labelIds: ['l102'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c138',
                            title: 'Mobile navigation overlaps content',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g119',
                    title: 'Investigating',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c139',
                            title: 'Unexpected Redux state reset',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Investigate unexpected changes to the Redux store',
                            memberIds: ['u101', 'u105'],
                            labelIds: ['l102', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c140',
                            title: 'Slow API response',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Investigate and improve API response times',
                            memberIds: ['u102'],
                            labelIds: ['l102', 'l106'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g120',
                    title: 'Resolved',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c141',
                            title: 'Fix duplicate task rendering',
                            status: 'done',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Prevent tasks from being rendered twice',
                            memberIds: ['u101'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c142',
                            title: 'Resolve CSS merge conflicts',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
        },
        {
            _id: 'b108',
            title: 'Trello Clone',
            isStarred: true,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' },
                { _id: 'u104', fullname: 'David Wilson', imgUrl: '' },
                { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' },
                { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g121',
                    title: 'Backlog',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c143',
                            title: 'Implement drag and drop',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Allow users to drag tasks between groups and reorder lists',
                            memberIds: ['u101', 'u102'],
                            labelIds: ['l101', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c144',
                            title: 'Add board members',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Allow users to add members to boards and assign them to tasks',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c145',
                            title: 'Implement task labels',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Support creating, editing, deleting and assigning labels',
                            memberIds: ['u101', 'u106'],
                            labelIds: ['l101'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c146',
                            title: 'Add activity history',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c147',
                            title: 'Implement real-time updates',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Synchronize board updates using sockets',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g122',
                    title: 'To Do',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c148',
                            title: 'Implement task CRUD',
                            status: 'todo',
                            priority: 'high',
                            dueDate: null,
                            description: 'Support creating, reading, updating and deleting tasks',
                            memberIds: ['u101'],
                            labelIds: ['l101'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c149',
                            title: 'Implement group CRUD',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Support creating, editing and deleting groups',
                            memberIds: ['u104'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        },
                        {
                            id: 'c150',
                            title: 'Add board background selection',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g123',
                    title: 'In Progress',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c151',
                            title: 'Build task details modal',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: 1797897600000,
                            description: 'Display task information inside a modal',
                            memberIds: ['u101', 'u106'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c152',
                            title: 'Configure nested routes',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Configure routes for boards and task details',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c153',
                            title: 'Design task details layout',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Create a Trello-style task details layout',
                            memberIds: ['u106', 'u103'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g124',
                    title: 'Done',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c154',
                            title: 'Create board index',
                            status: 'done',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Display all available boards',
                            memberIds: ['u101'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c155',
                            title: 'Implement starred boards',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        },
                        {
                            id: 'c156',
                            title: 'Create board filter',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        },
                        {
                            id: 'c157',
                            title: 'Connect Redux store',
                            status: 'done',
                            priority: 'high',
                            dueDate: null,
                            description: 'Manage board state using Redux',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c158',
                            title: 'Design board previews',
                            status: 'done',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Create the board preview cards',
                            memberIds: ['u106'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
        },
        {
            _id: 'b109',
            title: 'Product Design',
            isStarred: false,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' },
                { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' },
                { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' },
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g125',
                    title: 'Research',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c159',
                            title: 'Analyze competitor products',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Compare competing products and their features',
                            memberIds: ['u106', 'u103'],
                            labelIds: ['l105'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        },
                        {
                            id: 'c160',
                            title: 'Conduct user interviews',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: 1798243200000,
                            description: 'Collect feedback from potential users',
                            memberIds: ['u103'],
                            labelIds: ['l105'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c161',
                            title: 'Define user personas',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g126',
                    title: 'Design',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c162',
                            title: 'Create dashboard wireframes',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Design the initial dashboard wireframes',
                            memberIds: ['u106'],
                            labelIds: ['l104'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        },
                        {
                            id: 'c163',
                            title: 'Choose color palette',
                            status: 'in-progress',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u103', fullname: 'Sarah Miller', imgUrl: '' }
                        },
                        {
                            id: 'c164',
                            title: 'Design reusable components',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Create a consistent reusable component library',
                            memberIds: ['u106', 'u101'],
                            labelIds: ['l104', 'l106'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g127',
                    title: 'Review',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c165',
                            title: 'Review navigation prototype',
                            status: 'review',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Review the navigation and user experience',
                            memberIds: ['u105'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g128',
                    title: 'Approved',
                    archivedAt: null,
                    style: {},
                    tasks: []
                }
            ],
            activities: [],
            createdBy: { _id: 'u106', fullname: 'Michael Brown', imgUrl: '' }
        },
        {
            _id: 'b110',
            title: 'Backend Development',
            isStarred: false,
            archivedAt: null,
            style: {
                backgroundImage: ''
            },
            members: [
                { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' },
                { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' },
                { _id: 'u104', fullname: 'David Wilson', imgUrl: '' },
                { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
            ],
            labels: [
                { id: 'l101', title: 'Feature', color: '#216e4e' },
                { id: 'l102', title: 'Bug', color: '#ae2e24' },
                { id: 'l103', title: 'Urgent', color: '#946f00' },
                { id: 'l104', title: 'Design', color: '#0055cc' },
                { id: 'l105', title: 'Research', color: '#5e4db2' },
                { id: 'l106', title: 'Improvement', color: '#a54800' }
            ],
            groups: [
                {
                    id: 'g129',
                    title: 'To Do',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c166',
                            title: 'Create board API endpoints',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Create REST API endpoints for board operations',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c167',
                            title: 'Implement authorization middleware',
                            status: 'todo',
                            priority: 'high',
                            dueDate: 1797897600000,
                            description: 'Verify user permissions before allowing protected operations',
                            memberIds: ['u102', 'u105'],
                            labelIds: ['l101', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c168',
                            title: 'Connect MongoDB database',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Configure the MongoDB database connection',
                            memberIds: ['u104'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        },
                        {
                            id: 'c169',
                            title: 'Add server-side pagination',
                            status: 'todo',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g130',
                    title: 'In Progress',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c170',
                            title: 'Implement user authentication',
                            status: 'in-progress',
                            priority: 'high',
                            dueDate: 1798243200000,
                            description: 'Implement signup, login and logout functionality',
                            memberIds: ['u102', 'u101'],
                            labelIds: ['l101', 'l103'],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c171',
                            title: 'Create board service',
                            status: 'in-progress',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Implement database operations for boards',
                            memberIds: ['u101'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u101', fullname: 'Abi Abambi', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g131',
                    title: 'Code Review',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c172',
                            title: 'Review Express routes',
                            status: 'review',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Review API routes and controller implementation',
                            memberIds: ['u105'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u105', fullname: 'Emma Johnson', imgUrl: '' }
                        },
                        {
                            id: 'c173',
                            title: 'Review error handling',
                            status: 'review',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        }
                    ]
                },
                {
                    id: 'g132',
                    title: 'Done',
                    archivedAt: null,
                    style: {},
                    tasks: [
                        {
                            id: 'c174',
                            title: 'Initialize Node.js server',
                            status: 'done',
                            priority: 'high',
                            dueDate: null,
                            description: 'Set up the initial Express server',
                            memberIds: ['u102'],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
                        },
                        {
                            id: 'c175',
                            title: 'Configure environment variables',
                            status: 'done',
                            priority: '',
                            dueDate: null,
                            description: '',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: { _id: 'u104', fullname: 'David Wilson', imgUrl: '' }
                        }
                    ]
                }
            ],
            activities: [],
            createdBy: { _id: 'u102', fullname: 'Daniel Cohen', imgUrl: '' }
        }
    ]
    for (const board of demoBoards) {
        await storageService.post(STORAGE_KEY, board)
    }

}