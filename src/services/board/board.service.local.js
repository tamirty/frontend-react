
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
    updateTask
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

async function _createDemoBoards() {
    const boards = await storageService.query(STORAGE_KEY)

    if (boards.length) return

    const demoBoards = [
        {
            _id: 'b101',
            title: 'Robot dev proj',
            isStarred: false,
            createdBy: {
                _id: 'u101',
                fullname: 'Abi Abambi',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g101',
                    title: 'To Do',
                    tasks: [
                        { id: 'c101', title: 'Replace logo' },
                        { id: 'c102', title: 'Add samples' }
                    ],
                    style: {}
                },
                {
                    id: 'g102',
                    title: 'In Progress',
                    tasks: [
                        { id: 'c103', title: 'Build homepage' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b102',
            title: 'Website project',
            isStarred: true,
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g103',
                    title: 'To Do',
                    tasks: [
                        {
                            id: 'c104',
                            title: 'Create header',
                            status: 'todo',
                            priority: 'medium',
                            dueDate: null,
                            description: 'Build the main header of the website',
                            memberIds: [],
                            labelIds: [],
                            style: {},
                            archivedAt: null,
                            comments: [],
                            checklists: [],
                            byMember: null
                        }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b103',
            title: 'Mobile App Development',
            isStarred: true,
            createdBy: {
                _id: 'u102',
                fullname: 'Daniel Cohen',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g104',
                    title: 'To Do',
                    tasks: [
                        { id: 'c105', title: 'Design login screen' },
                        { id: 'c106', title: 'Create registration form' },
                        { id: 'c107', title: 'Implement push notifications' }
                    ],
                    style: {}
                },
                {
                    id: 'g105',
                    title: 'In Progress',
                    tasks: [
                        { id: 'c108', title: 'Build navigation menu' },
                        { id: 'c109', title: 'Connect authentication API' }
                    ],
                    style: {}
                },
                {
                    id: 'g106',
                    title: 'Done',
                    tasks: [
                        { id: 'c110', title: 'Initialize React Native project' },
                        { id: 'c111', title: 'Create GitHub repository' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b104',
            title: 'Marketing Campaign',
            isStarred: false,
            createdBy: {
                _id: 'u103',
                fullname: 'Sarah Miller',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g107',
                    title: 'Ideas',
                    tasks: [
                        { id: 'c112', title: 'Plan social media campaign' },
                        { id: 'c113', title: 'Research target audience' },
                        { id: 'c114', title: 'Create promotional video' }
                    ],
                    style: {}
                },
                {
                    id: 'g108',
                    title: 'In Progress',
                    tasks: [
                        { id: 'c115', title: 'Design Instagram posts' },
                        { id: 'c116', title: 'Write newsletter content' }
                    ],
                    style: {}
                },
                {
                    id: 'g109',
                    title: 'Published',
                    tasks: [
                        { id: 'c117', title: 'Launch company Facebook page' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b105',
            title: 'E-Commerce Platform',
            isStarred: true,
            createdBy: {
                _id: 'u101',
                fullname: 'Abi Abambi',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g110',
                    title: 'Backlog',
                    tasks: [
                        { id: 'c118', title: 'Add product reviews' },
                        { id: 'c119', title: 'Implement discount codes' },
                        { id: 'c120', title: 'Create wishlist functionality' },
                        { id: 'c121', title: 'Add order history page' }
                    ],
                    style: {}
                },
                {
                    id: 'g111',
                    title: 'To Do',
                    tasks: [
                        { id: 'c122', title: 'Build product details page' },
                        { id: 'c123', title: 'Create shopping cart' }
                    ],
                    style: {}
                },
                {
                    id: 'g112',
                    title: 'In Progress',
                    tasks: [
                        { id: 'c124', title: 'Implement product search' },
                        { id: 'c125', title: 'Connect payment gateway' }
                    ],
                    style: {}
                },
                {
                    id: 'g113',
                    title: 'Testing',
                    tasks: [
                        { id: 'c126', title: 'Test checkout process' }
                    ],
                    style: {}
                },
                {
                    id: 'g114',
                    title: 'Done',
                    tasks: [
                        { id: 'c127', title: 'Create product database' },
                        { id: 'c128', title: 'Configure backend server' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b106',
            title: 'Personal Tasks',
            isStarred: false,
            createdBy: {
                _id: 'u104',
                fullname: 'David Wilson',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g115',
                    title: 'This Week',
                    tasks: [
                        { id: 'c129', title: 'Organize computer files' },
                        { id: 'c130', title: 'Finish JavaScript course' },
                        { id: 'c131', title: 'Update personal portfolio' }
                    ],
                    style: {}
                },
                {
                    id: 'g116',
                    title: 'Next Week',
                    tasks: [
                        { id: 'c132', title: 'Start TypeScript course' },
                        { id: 'c133', title: 'Read React documentation' }
                    ],
                    style: {}
                },
                {
                    id: 'g117',
                    title: 'Completed',
                    tasks: [
                        { id: 'c134', title: 'Organize GitHub repositories' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b107',
            title: 'Software Bug Tracking',
            isStarred: false,
            createdBy: {
                _id: 'u105',
                fullname: 'Emma Johnson',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g118',
                    title: 'Reported',
                    tasks: [
                        { id: 'c135', title: 'Login button not responding' },
                        { id: 'c136', title: 'Incorrect date formatting' },
                        { id: 'c137', title: 'Search results not updating' },
                        { id: 'c138', title: 'Mobile navigation overlaps content' }
                    ],
                    style: {}
                },
                {
                    id: 'g119',
                    title: 'Investigating',
                    tasks: [
                        { id: 'c139', title: 'Unexpected Redux state reset' },
                        { id: 'c140', title: 'Slow API response' }
                    ],
                    style: {}
                },
                {
                    id: 'g120',
                    title: 'Resolved',
                    tasks: [
                        { id: 'c141', title: 'Fix duplicate task rendering' },
                        { id: 'c142', title: 'Resolve CSS merge conflicts' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b108',
            title: 'Trello Clone',
            isStarred: true,
            createdBy: {
                _id: 'u101',
                fullname: 'Abi Abambi',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g121',
                    title: 'Backlog',
                    tasks: [
                        { id: 'c143', title: 'Implement drag and drop' },
                        { id: 'c144', title: 'Add board members' },
                        { id: 'c145', title: 'Implement task labels' },
                        { id: 'c146', title: 'Add activity history' },
                        { id: 'c147', title: 'Implement real-time updates' }
                    ],
                    style: {}
                },
                {
                    id: 'g122',
                    title: 'To Do',
                    tasks: [
                        { id: 'c148', title: 'Implement task CRUD' },
                        { id: 'c149', title: 'Implement group CRUD' },
                        { id: 'c150', title: 'Add board background selection' }
                    ],
                    style: {}
                },
                {
                    id: 'g123',
                    title: 'In Progress',
                    tasks: [
                        { id: 'c151', title: 'Build task details modal' },
                        { id: 'c152', title: 'Configure nested routes' },
                        { id: 'c153', title: 'Design task details layout' }
                    ],
                    style: {}
                },
                {
                    id: 'g124',
                    title: 'Done',
                    tasks: [
                        { id: 'c154', title: 'Create board index' },
                        { id: 'c155', title: 'Implement starred boards' },
                        { id: 'c156', title: 'Create board filter' },
                        { id: 'c157', title: 'Connect Redux store' },
                        { id: 'c158', title: 'Design board previews' }
                    ],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b109',
            title: 'Product Design',
            isStarred: false,
            createdBy: {
                _id: 'u106',
                fullname: 'Michael Brown',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g125',
                    title: 'Research',
                    tasks: [
                        { id: 'c159', title: 'Analyze competitor products' },
                        { id: 'c160', title: 'Conduct user interviews' },
                        { id: 'c161', title: 'Define user personas' }
                    ],
                    style: {}
                },
                {
                    id: 'g126',
                    title: 'Design',
                    tasks: [
                        { id: 'c162', title: 'Create dashboard wireframes' },
                        { id: 'c163', title: 'Choose color palette' },
                        { id: 'c164', title: 'Design reusable components' }
                    ],
                    style: {}
                },
                {
                    id: 'g127',
                    title: 'Review',
                    tasks: [
                        { id: 'c165', title: 'Review navigation prototype' }
                    ],
                    style: {}
                },
                {
                    id: 'g128',
                    title: 'Approved',
                    tasks: [],
                    style: {}
                }
            ],
            activities: []
        },
        {
            _id: 'b110',
            title: 'Backend Development',
            isStarred: false,
            createdBy: {
                _id: 'u102',
                fullname: 'Daniel Cohen',
                imgUrl: ''
            },
            style: {
                backgroundImage: ''
            },
            labels: [],
            members: [],
            groups: [
                {
                    id: 'g129',
                    title: 'To Do',
                    tasks: [
                        { id: 'c166', title: 'Create board API endpoints' },
                        { id: 'c167', title: 'Implement authorization middleware' },
                        { id: 'c168', title: 'Connect MongoDB database' },
                        { id: 'c169', title: 'Add server-side pagination' }
                    ],
                    style: {}
                },
                {
                    id: 'g130',
                    title: 'In Progress',
                    tasks: [
                        { id: 'c170', title: 'Implement user authentication' },
                        { id: 'c171', title: 'Create board service' }
                    ],
                    style: {}
                },
                {
                    id: 'g131',
                    title: 'Code Review',
                    tasks: [
                        { id: 'c172', title: 'Review Express routes' },
                        { id: 'c173', title: 'Review error handling' }
                    ],
                    style: {}
                },
                {
                    id: 'g132',
                    title: 'Done',
                    tasks: [
                        { id: 'c174', title: 'Initialize Node.js server' },
                        { id: 'c175', title: 'Configure environment variables' }
                    ],
                    style: {}
                }
            ],
            activities: []
        }
    ]
    for (const board of demoBoards) {
        await storageService.post(STORAGE_KEY, board)
    }

}