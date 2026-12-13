import { useState } from 'react'
import { UserAvatar } from './UserAvatar'

export function TaskMemberPicker({ members, memberIds, onToggleMember }) {

    const [search, setSearch] = useState('')

    const filteredMembers = members.filter(member =>
        member.fullname.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="task-member-picker">

            <button popovertarget="task-member-menu">+</button>

            <div
                id="task-member-menu"
                className="task-member-menu"
                popover="auto"
            >
                <header>
                    <h4>Members</h4>

                    <button
                        popovertarget="task-member-menu"
                        popovertargetaction="hide"
                    >
                        ×
                    </button>
                </header>

                <input
                    type="text"
                    placeholder="Search members"
                    value={search}
                    onChange={ev => setSearch(ev.target.value)}
                />

                <h5>Board members</h5>

                {filteredMembers.map(member => (
                    <button
                        className="member-option"
                        key={member._id}
                        onClick={() => onToggleMember(member._id)}
                    >
                        <UserAvatar user={member} />

                        <span>{member.fullname}</span>

                        {memberIds.includes(member._id) && (
                            <span className="member-check">✓</span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    )
}