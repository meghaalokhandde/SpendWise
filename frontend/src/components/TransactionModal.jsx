
import { useEffect, useState } from 'react'

function TransactionModal({ onClose, onSave, initialData = null }) {
    const [form, setForm] = useState({
        title: '',
        category: 'Food',
        amount: '',
        type: 'expense',
        date: new Date().toISOString().split('T')[0]
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (initialData) {
            setForm({
                title: initialData.title || '',
                category: initialData.category || 'Other',
                amount: initialData.amount ?? '',
                type: initialData.type?.toLowerCase() || 'expense',
                date: initialData.date?.slice(0, 10) ||
                    new Date().toISOString().split('T')[0]
            })
        }
    }, [initialData])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!form.title.trim() || Number(form.amount) <= 0) {
            setError('Enter a title and a valid amount.')
            return
        }

        setLoading(true)

        try {
            await onSave({
                ...form,
                title: form.title.trim(),
                amount: Number(form.amount)
            })
            onClose()
        } catch (err) {
            setError(err.message || 'Unable to save transaction.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="transaction-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <span className="form-eyebrow">YOUR FINANCES</span>
                        <h2>{initialData ? 'Edit Transaction' : 'Add Transaction'}</h2>
                    </div>
                    <button type="button" className="modal-close" onClick={onClose}>
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>Transaction type</label>

                    <div className="transaction-type-options">
                        <button
                            type="button"
                            className={form.type === 'income' ? 'selected income-option' : ''}
                            onClick={() => setForm({ ...form, type: 'income' })}
                        >
                            Income
                        </button>

                        <button
                            type="button"
                            className={form.type === 'expense' ? 'selected expense-option' : ''}
                            onClick={() => setForm({ ...form, type: 'expense' })}
                        >
                            Expense
                        </button>
                    </div>

                    <label htmlFor="transaction-title">Title</label>
                    <input
                        id="transaction-title"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="e.g. Grocery shopping"
                        required
                    />

                    <label htmlFor="transaction-category">Category</label>
                    <select
                        id="transaction-category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                    >
                        <option>Food</option>
                        <option>Shopping</option>
                        <option>Transport</option>
                        <option>Entertainment</option>
                        <option>Bills</option>
                        <option>Health</option>
                        <option>Salary</option>
                        <option>Freelance</option>
                        <option>Investment</option>
                        <option>Other</option>
                    </select>

                    <label htmlFor="transaction-amount">Amount (₹)</label>
                    <input
                        id="transaction-amount"
                        name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.amount}
                        onChange={handleChange}
                        placeholder="Enter amount"
                        required
                    />

                    <label htmlFor="transaction-date">Date</label>
                    <input
                        id="transaction-date"
                        name="date"
                        type="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                    />

                    {error && <p className="auth-error">{error}</p>}

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="auth-submit" disabled={loading}>
                            {loading
                                ? 'Saving...'
                                : initialData
                                    ? 'Update Transaction'
                                    : 'Save Transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default TransactionModal
