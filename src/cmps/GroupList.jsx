import { useState } from 'react'
import { GroupPreview } from './GroupPreview'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'

export function GroupList({ groups, onAddGroup, onRemoveGroup, onUpdateGroup }) {

    const [isAdding, setIsAdding] = useState(false)
    const [title, setTitle] = useState('')

    function handleChange({ target }) {
        setTitle(target.value)
    }

    function onSaveGroup(ev) {
        ev.preventDefault()

        if (!title.trim()) return

        onAddGroup(title.trim())
        setTitle('')
        setIsAdding(false)
    }

    return (
        <SortableContext
            items={groups.map(group => group.id)}
            strategy={horizontalListSortingStrategy}
        >
            <ul className="group-list">
                {groups.map(group =>
                    <li key={group.id}>
                        <GroupPreview
                            group={group}
                            onUpdateGroup={onUpdateGroup}
                            onRemoveGroup={onRemoveGroup}
                        />
                    </li>

                )}
                <li>
                    {isAdding ? (
                        <form className="add-group-form" onSubmit={onSaveGroup}>
                            <input
                                type="text"
                                placeholder="Enter list name..."
                                value={title}
                                onChange={handleChange}
                                autoFocus
                            />

                            <div className="add-group-actions">
                                <button type="submit">Add list</button>

                                <button
                                    type="button"
                                    onClick={() => setIsAdding(false)}
                                >
                                    ×
                                </button>
                            </div>
                        </form>
                    ) : (
                        <button
                            className="add-group-btn"
                            onClick={() => setIsAdding(true)}
                        >
                            + Add another list
                        </button>
                    )}
                </li>
            </ul>
        </SortableContext>

    )
}