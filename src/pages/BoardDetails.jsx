import { useEffect } from 'react'
import { useParams, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { loadBoard, addBoardMsg } from '../store/actions/board.actions'
import { GroupList } from '../cmps/GroupList'
import { boardService } from '../services/board/'
import { addNewGroup, removeGroup, updateGroup } from '../store/actions/group.actions'
import { UserAvatar } from '../cmps/UserAvatar'

export function BoardDetails() {

  const { boardId } = useParams()
  const board = useSelector(storeState => storeState.boardModule.board)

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

      <GroupList
        groups={board.groups || []}
        onAddGroup={onAddGroup}
        onRemoveGroup={onRemoveGroup}
        onUpdateGroup={onUpdateGroup}
      />
      <Outlet />
    </section>
  )
}