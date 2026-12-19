const { DEV, VITE_LOCAL } = import.meta.env

import { getRandomIntInclusive, makeId } from '../util.service'

import { boardService as local } from './board.service.local'
import { boardService as remote } from './board.service.remote'

const service = (VITE_LOCAL === 'true') ? local : remote

export const boardService = {
    getEmptyBoard,
    getEmptyGroup,
    getEmptyTask,
    getDefaultFilter,
    getGroupColors,
    getDefaultLabels,
    ...service
}

function getEmptyBoard() {
    return {
        _id: '',
        title: '',
        isStarred: false,
        archivedAt: null,
        style: {
            backgroundImage: '',
            backgroundColor: '#0079bf'
        },
        members: [],
        labels: getDefaultLabels(),
        groups: [],
        activities: [],
        createdBy: null,
    }
}

function getEmptyGroup() {
    return {
        id: makeId(),
        title: '',
        archivedAt: null,
        tasks: [],
        style: {}
    }
}

function getEmptyTask() {
    return {
        id: makeId(),
        title: '',
        status: '',
        priority: '',
        dueDate: null,
        description: '',
        memberIds: [],
        labelIds: [],
        style: {},
        archivedAt: null,
        comments: [],
        checklists: [],
        byMember: null,
    }
}

function getDefaultFilter() {
    return {
        txt: '',
        sortField: '',
        sortDir: '',
    }
}

function getGroupColors() {
    return [
        '#F18476', // Coral
        '#F29A58', // Peach
        '#E7B337', // Honey
        '#A4C35F', // Pistachio
        '#55BC97', // Mint
        '#61B6EA', // Sky
        '#94A5F5', // Periwinkle
        '#C28AE6', // Lilac
        '#EA83AD', // Rose
        '#CEAA89', // Sand
    ]
}

function getDefaultLabels() {
    return [
        { id: 'l101', title: 'Feature', color: '#216e4e' },
        { id: 'l102', title: 'Bug', color: '#ae2e24' },
        { id: 'l103', title: 'Urgent', color: '#946f00' },
        { id: 'l104', title: 'Design', color: '#0055cc' },
        { id: 'l105', title: 'Research', color: '#5e4db2' },
        { id: 'l106', title: 'Improvement', color: '#a54800' }
    ]
}


// Easy access to this service from the dev tools console
// when using script - dev / dev:local

if (DEV) window.boardService = boardService
