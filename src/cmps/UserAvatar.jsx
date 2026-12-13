export function UserAvatar({ user }) {

    const colors = [
        '#0055cc',
        '#216e4e',
        '#5e4db2',
        '#a54800',
        '#ae2e24',
        '#164555',
        '#946f00'
    ]

    const colorIdx = user._id
        .split('')
        .reduce((sum, char) => sum + char.charCodeAt(0), 0)
        % colors.length

    const initials = user.fullname
        .split(' ')
        .map(name => name.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase()

    return (
        <div
            className="user-avatar"
            title={user.fullname}
            style={{ backgroundColor: colors[colorIdx] }}
        >
            {user.imgUrl ? (
                <img src={user.imgUrl} alt={user.fullname} />
            ) : (
                <span>{initials}</span>
            )}
        </div>
    )
}