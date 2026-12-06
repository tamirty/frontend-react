import { GroupPreview } from './GroupPreview'

export function GroupList({ groups, onAddGroup, onRemoveGroup, onUpdateGroup }) {
    return (
        <ul className="group-list">
            {groups.map(group =>
                <li key={group.id}>
                    <GroupPreview group={group} onUpdateGroup={onUpdateGroup} />
                    <button onClick={() => onRemoveGroup(group.id)}>X</button>
                </li>

            )}
            <li>
                <button onClick={onAddGroup}>+ Add another list</button>
            </li>
        </ul>
    )
}