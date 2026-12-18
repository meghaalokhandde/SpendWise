import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../services/api'

function Savings() {
    const [goals, setGoals] = useState([])
    const [loading, setLoading] = useState(true)
    const [pageError, setPageError] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [modalMode, setModalMode] = useState('create')
    const [activeGoal, setActiveGoal] = useState(null)

    const [form, setForm] = useState({
        name: '',
        target: '',
        saved: '',
        amount: ''
    })

    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const fetchGoals = async () => {
            try {
                setPageError('')
                const data = await apiRequest('/savings')
                setGoals(Array.isArray(data) ? data : [])
            } catch (err) {
                setPageError(err.message || 'Could not load savings goals.')
            } finally {
                setLoading(false)
            }
        }

        fetchGoals()
    }, [])

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(Number(amount || 0))

    const totals = useMemo(() => {
        return goals.reduce(
            (result, goal) => ({
                target: result.target + Number(goal.target || 0),
                saved: result.saved + Number(goal.saved || 0)
            }),
            { target: 0, saved: 0 }
        )
    }, [goals])

    const overallProgress = totals.target > 0
        ? Math.min((totals.saved / totals.target) * 100, 100)
        : 0

    const openCreateModal = () => {
        setModalMode('create')
        setActiveGoal(null)
        setForm({ name: '', target: '', saved: '', amount: '' })
        setError('')
        setShowModal(true)
    }

    const openEditModal = (goal) => {
        setModalMode('edit')
        setActiveGoal(goal)
        setForm({
            name: goal.name,
            target: String(goal.target),
            saved: String(goal.saved),
            amount: ''
        })
        setError('')
        setShowModal(true)
    }

    const openAddMoneyModal = (goal) => {
        setModalMode('add')
        setActiveGoal(goal)
        setForm({ name: '', target: '', saved: '', amount: '' })
        setError('')
        setShowModal(true)
    }

    const closeModal = () => {
        if (saving) return
        setShowModal(false)
        setActiveGoal(null)
        setError('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            setSaving(true)

            if (modalMode === 'create') {
                const target = Number(form.target)
                const saved = Number(form.saved || 0)

                if (!form.name.trim() || !Number.isFinite(target) ||
                    target <= 0 || !Number.isFinite(saved) || saved < 0) {
                    setError('Please enter valid goal details.')
                    return
                }

                if (saved > target) {
                    setError('Saved amount cannot be greater than target amount.')
                    return
                }

                const newGoal = await apiRequest('/savings', {
                    method: 'POST',
                    body: JSON.stringify({
                        name: form.name.trim(),
                        target,
                        saved
                    })
                })

                setGoals(previous => [...previous, newGoal])
            }

            if (modalMode === 'edit') {
                const target = Number(form.target)

                if (!form.name.trim() || !Number.isFinite(target) || target <= 0) {
                    setError('Please enter a valid name and target amount.')
                    return
                }

                if (target < Number(activeGoal.saved)) {
                    setError('Target cannot be less than the amount already saved.')
                    return
                }

                const updatedGoal = await apiRequest(`/savings/${activeGoal.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        name: form.name.trim(),
                        target
                    })
                })

                setGoals(previous =>
                    previous.map(goal =>
                        goal.id === activeGoal.id ? updatedGoal : goal
                    )
                )
            }

            if (modalMode === 'add') {
                const amount = Number(form.amount)

                if (!Number.isFinite(amount) || amount <= 0) {
                    setError('Please enter a valid amount.')
                    return
                }

                const updatedGoal = await apiRequest(
                    `/savings/${activeGoal.id}/add-money?amount=${encodeURIComponent(amount)}`,
                    { method: 'POST' }
                )

                setGoals(previous =>
                    previous.map(goal =>
                        goal.id === activeGoal.id ? updatedGoal : goal
                    )
                )
            }

            setShowModal(false)
            setActiveGoal(null)
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    const deleteGoal = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this savings goal?'
        )

        if (!confirmed) return

        try {
            setPageError('')
            await apiRequest(`/savings/${id}`, { method: 'DELETE' })
            setGoals(previous => previous.filter(goal => goal.id !== id))
        } catch (err) {
            setPageError(err.message || 'Could not delete this goal.')
        }
    }

    const getProgress = (goal) =>
        Number(goal.target) > 0
            ? Math.min((Number(goal.saved) / Number(goal.target)) * 100, 100)
            : 0

    const completedGoals = goals.filter(
        goal => Number(goal.saved) >= Number(goal.target)
    ).length

    if (loading) {
        return (
            <div className="savings-page">
                <div className="dashboard-panel">
                    <p>Loading your savings goals...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="savings-page">
            <div className="dashboard-heading">
                <div>
                    <span className="form-eyebrow">BUILD YOUR FUTURE</span>
                    <h1>Savings Goals</h1>
                    <p>Set goals, save consistently and celebrate your progress.</p>
                </div>

                <button className="primary-button" onClick={openCreateModal}>
                    + Create Goal
                </button>
            </div>

            {pageError && <p className="auth-error">{pageError}</p>}

            <div className="savings-overview-card">
                <div className="savings-overview-content">
                    <span>YOUR TOTAL SAVINGS</span>
                    <h2>{formatCurrency(totals.saved)}</h2>
                    <p>Across all your savings goals</p>
                </div>

                <div className="savings-overview-progress">
                    <div className="savings-overview-progress-top">
                        <span>Overall progress</span>
                        <strong>{overallProgress.toFixed(1)}%</strong>
                    </div>

                    <div className="savings-overview-track">
                        <div
                            className="savings-overview-fill"
                            style={{ width: `${overallProgress}%` }}
                        />
                    </div>

                    <span className="savings-overview-target">
                        Target: {formatCurrency(totals.target)}
                    </span>
                </div>
            </div>

            <div className="savings-stats-grid">
                <div className="savings-stat-card">
                    <span>Total Goals</span>
                    <h2>{goals.length}</h2>
                    <small>Your active savings goals</small>
                </div>

                <div className="savings-stat-card">
                    <span>Total Saved</span>
                    <h2 className="positive-text">{formatCurrency(totals.saved)}</h2>
                    <small>Amount accumulated</small>
                </div>

                <div className="savings-stat-card">
                    <span>Completed Goals</span>
                    <h2>{completedGoals}</h2>
                    <small>Goals successfully achieved</small>
                </div>
            </div>

            <div className="savings-section-heading">
                <div>
                    <h2>Your Goals</h2>
                    <p>Keep moving closer to what matters to you.</p>
                </div>
                <span>{goals.length} goals</span>
            </div>

            {goals.length === 0 ? (
                <div className="dashboard-panel savings-empty-state">
                    <div className="savings-empty-icon">₹</div>
                    <h3>Start your savings journey</h3>
                    <p>
                        You haven't created any savings goals yet.
                        Create your first goal and start tracking your progress.
                    </p>
                </div>
            ) : (
                <div className="savings-goals-grid">
                    {goals.map(goal => {
                        const progress = getProgress(goal)
                        const remaining = Math.max(
                            Number(goal.target) - Number(goal.saved),
                            0
                        )
                        const completed = progress >= 100

                        return (
                            <div className="savings-goal-card" key={goal.id}>
                                <div className="savings-goal-top">
                                    <div className="savings-goal-icon">✧</div>

                                    <div className="savings-goal-actions">
                                        <button
                                            onClick={() => openEditModal(goal)}
                                            title="Edit goal"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => deleteGoal(goal.id)}
                                            title="Delete goal"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                <h3>{goal.name}</h3>

                                <span className={`goal-status ${completed ? 'completed' : ''}`}>
                                    {completed ? 'Goal completed' : 'In progress'}
                                </span>

                                <div className="savings-goal-amounts">
                                    <div>
                                        <span>Saved so far</span>
                                        <strong>{formatCurrency(goal.saved)}</strong>
                                    </div>

                                    <div className="goal-target-amount">
                                        <span>Target</span>
                                        <strong>{formatCurrency(goal.target)}</strong>
                                    </div>
                                </div>

                                <div className="savings-goal-progress-track">
                                    <div
                                        className="savings-goal-progress-fill"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>

                                <div className="savings-goal-progress-labels">
                                    <span>{progress.toFixed(1)}% completed</span>
                                    <span>
                                        {completed
                                            ? 'Completed!'
                                            : `${formatCurrency(remaining)} left`}
                                    </span>
                                </div>

                                <button
                                    className="add-savings-button"
                                    onClick={() => openAddMoneyModal(goal)}
                                    disabled={completed}
                                >
                                    {completed ? 'Goal Achieved ✓' : '+ Add Money'}
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div
                        className="transaction-modal savings-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <span className="form-eyebrow">SAVINGS PLANNER</span>
                                <h2>
                                    {modalMode === 'create'
                                        ? 'Create Savings Goal'
                                        : modalMode === 'edit'
                                            ? 'Edit Savings Goal'
                                            : 'Add Money'}
                                </h2>
                            </div>

                            <button
                                className="modal-close"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {modalMode === 'create' && (
                                <>
                                    <label htmlFor="goal-name">Goal Name</label>
                                    <input
                                        id="goal-name"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g. Emergency Fund"
                                        required
                                    />

                                    <label htmlFor="goal-target">Target Amount (₹)</label>
                                    <input
                                        id="goal-target"
                                        type="number"
                                        min="1"
                                        value={form.target}
                                        onChange={e => setForm({ ...form, target: e.target.value })}
                                        placeholder="Enter target amount"
                                        required
                                    />

                                    <label htmlFor="goal-saved">Already Saved (₹)</label>
                                    <input
                                        id="goal-saved"
                                        type="number"
                                        min="0"
                                        value={form.saved}
                                        onChange={e => setForm({ ...form, saved: e.target.value })}
                                        placeholder="0"
                                    />
                                </>
                            )}

                            {modalMode === 'edit' && (
                                <>
                                    <label htmlFor="edit-goal-name">Goal Name</label>
                                    <input
                                        id="edit-goal-name"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        required
                                    />

                                    <label htmlFor="edit-goal-target">Target Amount (₹)</label>
                                    <input
                                        id="edit-goal-target"
                                        type="number"
                                        min="1"
                                        value={form.target}
                                        onChange={e => setForm({ ...form, target: e.target.value })}
                                        required
                                    />
                                </>
                            )}

                            {modalMode === 'add' && (
                                <>
                                    <p className="add-money-goal-name">
                                        Goal: <strong>{activeGoal?.name}</strong>
                                    </p>

                                    <label htmlFor="add-goal-amount">Amount to Add (₹)</label>
                                    <input
                                        id="add-goal-amount"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={form.amount}
                                        onChange={e => setForm({ ...form, amount: e.target.value })}
                                        placeholder="Enter amount"
                                        required
                                    />
                                </>
                            )}

                            {error && <p className="auth-error">{error}</p>}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="auth-submit"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Please wait...'
                                        : modalMode === 'create'
                                            ? 'Create Goal'
                                            : modalMode === 'edit'
                                                ? 'Save Changes'
                                                : 'Add Money'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Savings