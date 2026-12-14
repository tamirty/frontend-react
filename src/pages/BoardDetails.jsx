import { useState, useEffect } from 'react'
import { useParams, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { loadBoard, addBoardMsg } from '../store/actions/board.actions'
import { GroupList } from '../cmps/GroupList'
import { boardService } from '../services/board/'
import { addNewGroup, removeGroup, updateGroup } from '../store/actions/group.actions'
import { UserAvatar } from '../cmps/UserAvatar'

import {
  DndContext,
  closestCorners,
  pointerWithin,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay
} from '@dnd-kit/core'

import { arrayMove } from '@dnd-kit/sortable'
import { updateBoard } from '../store/actions/board.actions'

export function BoardDetails() {

  const { boardId } = useParams()
  const board = useSelector(storeState => storeState.boardModule.board)
  const [dragGroups, setDragGroups] = useState(null)
  const [activeTask, setActiveTask] = useState(null)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    })
  )

  useEffect(() => {
    loadBoard(boardId)
  }, [boardId])

  async function onAddGroup(title) {
    const group = boardService.getEmptyGroup()
    group.title = title
    if (!group.title?.trim()) return

    try {
      await addNewGroup(board._id, group)
      showSuccessMsg(`Group added (name: ${group.title})`)
    } catch (err) {
      showErrorMsg('Cannot add group')
    }
  }

  async function onRemoveGroup(groupId) {
    try {
      await removeGroup(board._id, groupId)
      showSuccessMsg(`Group removed (id: ${groupId})`)
    } catch (err) {
      showErrorMsg('Cannot remove group')
    }
  }

  async function onUpdateGroup(group) {
    try {
      await updateGroup(board._id, group)
      showSuccessMsg(`Group updated (id: ${group.id})`)
    } catch (err) {
      showErrorMsg('Cannot update group')
    }
  }

  async function onAddBoardMsg(boardId) {
    try {
      await addBoardMsg(boardId, 'bla bla ' + parseInt(Math.random() * 10))
      showSuccessMsg(`Board msg added`)
    } catch (err) {
      showErrorMsg('Cannot add board msg')
    }
  }

  function collisionDetection(args) {
    if (args.active.data.current.type === 'group') {
      return closestCorners({
        ...args,
        droppableContainers: args.droppableContainers.filter(
          container => container.data.current?.type === 'group'
        )
      })
    }

    const collisions = pointerWithin(args)

    if (collisions.length > 0) {
      const taskCollisions = collisions.filter(collision =>
        args.droppableContainers.find(
          container => container.id === collision.id
        )?.data.current?.type === 'task'
      )

      return taskCollisions.length > 0
        ? taskCollisions
        : collisions
    }

    return closestCorners(args)
  }

  function onDragStart({ active }) {
    if (active.data.current.type === 'group') return

    const groupId = active.data.current.groupId

    const group = board.groups.find(
      group => group.id === groupId
    )

    const task = group?.tasks.find(
      task => task.id === active.id
    )

    setActiveTask(task)
    setDragGroups(board.groups)
  }

  function onDragOver({ active, over }) {
    if (active.data.current.type === 'group') return

    if (!over) return
    if (active.id === over.id) return

    setDragGroups(prevGroups => {
      if (!prevGroups) return prevGroups

      const sourceGroup = prevGroups.find(group =>
        group.tasks.some(task => task.id === active.id)
      )

      const targetGroup = prevGroups.find(
        group => group.id === over.data.current.groupId
      )

      if (!sourceGroup || !targetGroup) return prevGroups
      if (sourceGroup.id === targetGroup.id) return prevGroups

      const taskToMove = sourceGroup.tasks.find(
        task => task.id === active.id
      )

      const targetTasks = [...targetGroup.tasks]

      const newIndex = targetTasks.findIndex(
        task => task.id === over.id
      )

      targetTasks.splice(
        newIndex === -1 ? targetTasks.length : newIndex,
        0,
        taskToMove
      )

      return prevGroups.map(group => {
        if (group.id === sourceGroup.id) {
          return {
            ...group,
            tasks: group.tasks.filter(
              task => task.id !== active.id
            )
          }
        }

        if (group.id === targetGroup.id) {
          return {
            ...group,
            tasks: targetTasks
          }
        }

        return group
      })
    })
  }

  async function onDragEnd({ active, over }) {

    if (active.data.current.type === 'group') {
      if (!over || active.id === over.id) return

      const oldIndex = board.groups.findIndex(
        group => group.id === active.id
      )

      const newIndex = board.groups.findIndex(
        group => group.id === over.id
      )

      if (oldIndex === -1 || newIndex === -1) return

      const groups = arrayMove(
        board.groups,
        oldIndex,
        newIndex
      )

      const boardToSave = { ...board, groups }

      setDragGroups(groups)

      try {
        await updateBoard(boardToSave)
      } catch (err) {
        showErrorMsg('Cannot move group')
      } finally {
        setDragGroups(null)
      }

      return
    }

    setActiveTask(null)

    if (!over || !dragGroups) {
      setDragGroups(null)
      return
    }

    let groups = dragGroups

    const sourceGroup = groups.find(group =>
      group.tasks.some(task => task.id === active.id)
    )

    const targetGroup = groups.find(
      group => group.id === over.data.current.groupId
    )

    if (!sourceGroup || !targetGroup) {
      setDragGroups(null)
      return
    }

    if (sourceGroup.id === targetGroup.id) {
      const oldIndex = sourceGroup.tasks.findIndex(
        task => task.id === active.id
      )

      const newIndex = sourceGroup.tasks.findIndex(
        task => task.id === over.id
      )

      if (newIndex !== -1 && oldIndex !== newIndex) {
        groups = groups.map(group =>
          group.id === sourceGroup.id
            ? {
              ...group,
              tasks: arrayMove(
                group.tasks,
                oldIndex,
                newIndex
              )
            }
            : group
        )
      }
    }

    const boardToSave = { ...board, groups }

    setDragGroups(groups)

    try {
      await updateBoard(boardToSave)
    } catch (err) {
      showErrorMsg('Cannot move task')
    } finally {
      setDragGroups(null)
    }
  }

  function onDragCancel() {
    setActiveTask(null)
    setDragGroups(null)
  }

  if (!board || board._id !== boardId) {
    return <div>Loading...</div>
  }

  return (
    <section className="board-details" style={{
      background: board.style?.backgroundColor
    }}>
      <header className="board-header">
        <h1>{board.title}</h1>

        <div className="board-members">
          {board.members.map(member => (
            <UserAvatar
              key={member._id}
              user={member}
            />
          ))}
        </div>

        <Link to="/board">Back to board list</Link>
      </header>
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
      >
        <GroupList
          groups={dragGroups ?? board.groups ?? []}
          onAddGroup={onAddGroup}
          onRemoveGroup={onRemoveGroup}
          onUpdateGroup={onUpdateGroup}
        />

        <DragOverlay>
          {activeTask && (
            <article className="task-preview drag-overlay">
              <div className="task-content">
                {activeTask.title}
              </div>
            </article>
          )}
        </DragOverlay>
      </DndContext>
      <Outlet />
    </section>
  )
}