import { useState } from 'react'

export function BoardCreate({ boardToEdit, onSaveBoard, onClose }) {

    const colors = [
        'linear-gradient(135deg, #6554c0, #cd75b7)',
        'linear-gradient(135deg, #0747a6, #00b8d9)',
        'linear-gradient(135deg, #403294, #8f72ff)',
        'linear-gradient(135deg, #c52f64, #ff9f50)',
        'linear-gradient(135deg, #00675b, #42d6a4)',
        'linear-gradient(135deg, #102a56, #347cf2)',
        'linear-gradient(135deg, #662280, #ed579b)',
        'linear-gradient(135deg, #98243c, #ff7043)',
        'linear-gradient(135deg, #037c68, #adcd42)',
        'linear-gradient(135deg, #30236b, #006e94 55%, #59e0c4)',
        'linear-gradient(135deg, #4d40c4, #a364d8 55%, #ff99bc)',
        'linear-gradient(135deg, #c55314, #ffd25c)',
    ]


    const [title, setTitle] = useState(boardToEdit?.title || '')
    const [color, setColor] = useState(boardToEdit?.style?.backgroundColor || colors[0])

    function handleChange({ target }) {
        setTitle(target.value)
    }

    async function onSubmit(ev) {
        ev.preventDefault()

        if (!title.trim()) return

        await onSaveBoard(title.trim(), color)
        onClose()
    }

    return (
        <dialog className="board-create-modal" open>

            <header>
                <h3>{boardToEdit ? 'Edit board' : 'Create board'}</h3>
                <button onClick={onClose}>×</button>
            </header>

            <div
                className="board-create-preview"
                style={{ background: color }}>
                <div className="preview-group">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                <div className="preview-group">
                    <span></span>
                    <span></span>
                </div>

                <div className="preview-group">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>

            <form onSubmit={onSubmit}>

                <label>Background</label>

                <div className="board-color-options">
                    {colors.map(currColor => (
                        <button
                            key={currColor}
                            type="button"
                            style={{ background: currColor }}
                            onClick={() => setColor(currColor)}
                        >
                            {color === currColor && '✓'}
                        </button>
                    ))}
                </div>

                <label htmlFor="board-title">Board title *</label>

                <input
                    id="board-title"
                    type="text"
                    value={title}
                    onChange={handleChange}
                    placeholder="Enter board title"
                    autoFocus
                />

                <button
                    className="create-board-btn"
                    type="submit"
                    disabled={!title.trim()}
                >
                    {boardToEdit ? 'Save' : 'Create'}
                </button>

                <button
                    className="cancel-board-btn"
                    type="button"
                    onClick={onClose}
                >
                    Cancel
                </button>

            </form>

        </dialog>
    )
}