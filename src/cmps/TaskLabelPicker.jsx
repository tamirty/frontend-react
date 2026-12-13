import { useState } from 'react'
import { makeId } from '../services/util.service'

export function TaskLabelPicker({
    labels,
    labelIds,
    onToggleLabel,
    onAddLabel,
    onUpdateLabel,
    onRemoveLabel }) {

    const [labelToEdit, setLabelToEdit] = useState(null)
    const [isSaving, setIsSaving] = useState(false)

    const colors = [
        '#216e4e',
        '#946f00',
        '#a54800',
        '#ae2e24',
        '#5e4db2',
        '#0055cc',
        '#164555',
        '#37471f',
        '#50253f',
        '#454f59'
    ]

    function onCreateLabel() {
        setLabelToEdit({
            id: '',
            title: '',
            color: '#216e4e'
        })
    }

    function handleChange({ target }) {
        const { name, value } = target

        setLabelToEdit(prev => ({
            ...prev,
            [name]: value
        }))
    }

    async function onSaveLabel(ev) {
        ev.preventDefault()

        if (isSaving || !labelToEdit.title.trim()) return

        setIsSaving(true)

        try {
            if (labelToEdit.id) {
                await onUpdateLabel(labelToEdit)
            } else {
                const newLabel = {
                    ...labelToEdit,
                    id: makeId()
                }

                await onAddLabel(newLabel)
            }

            setLabelToEdit(null)
        } catch (err) {
            console.log('Cannot save label', err)
        } finally {
            setIsSaving(false)
        }
    }

    async function onDeleteLabel() {
        if (isSaving) return

        if (!confirm('Delete this label from all tasks?')) return

        setIsSaving(true)

        try {
            await onRemoveLabel(labelToEdit.id)
            setLabelToEdit(null)
        } catch (err) {
            console.log('Cannot delete label', err)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="task-label-picker">

            <button popovertarget="task-label-menu">
                +
            </button>

            <div
                id="task-label-menu"
                className="task-label-menu"
                popover="auto"
            >
                <header>
                    {labelToEdit && (
                        <button
                            disabled={isSaving}
                            onClick={() => setLabelToEdit(null)}
                        >
                            ‹
                        </button>
                    )}

                    <h4>
                        {!labelToEdit
                            ? 'Labels'
                            : labelToEdit.id
                                ? 'Edit label'
                                : 'Create label'}
                    </h4>

                    <button
                        popovertarget="task-label-menu"
                        popovertargetaction="hide"
                    >
                        ×
                    </button>
                </header>

                {!labelToEdit ? (
                    <>
                        {labels.map(label => (
                            <div
                                className="label-option"
                                key={label.id}
                            >
                                <input
                                    type="checkbox"
                                    checked={labelIds.includes(label.id)}
                                    onChange={() => onToggleLabel(label.id)}
                                />

                                <span style={{
                                    backgroundColor: label.color
                                }}>
                                    {label.title}
                                </span>

                                <button
                                    className="edit-label-btn"
                                    onClick={() => setLabelToEdit({ ...label })}
                                >
                                    ✎
                                </button>
                            </div>
                        ))}

                        <button
                            className="create-label-btn"
                            onClick={onCreateLabel}
                        >
                            Create a new label
                        </button>
                    </>
                ) : (
                    <form
                        className="label-edit-form"
                        onSubmit={onSaveLabel}
                    >
                        <div
                            className="label-color-preview"
                            style={{
                                backgroundColor: labelToEdit.color
                            }}
                        >
                            {labelToEdit.title || 'Label preview'}
                        </div>

                        <label htmlFor="label-title">Title</label>

                        <input
                            id="label-title"
                            name="title"
                            value={labelToEdit.title}
                            onChange={handleChange}
                            autoFocus
                        />

                        <label>Select a color</label>

                        <div className="label-colors">
                            {colors.map(color => (
                                <button
                                    type="button"
                                    key={color}
                                    style={{ backgroundColor: color }}
                                    onClick={() => setLabelToEdit(prev => ({
                                        ...prev,
                                        color
                                    }))}
                                >
                                    {labelToEdit.color === color && '✓'}
                                </button>
                            ))}
                        </div>

                        <div className="label-edit-actions">
                            <button type="submit" disabled={isSaving}>
                                {isSaving
                                    ? 'Saving...'
                                    : labelToEdit.id ? 'Save' : 'Create'}
                            </button>

                            {labelToEdit.id && (
                                <button
                                    type="button"
                                    className="delete-label-btn"
                                    onClick={onDeleteLabel}
                                    disabled={isSaving}
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}