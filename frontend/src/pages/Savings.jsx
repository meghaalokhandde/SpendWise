
import { useEffect, useState } from 'react'

function Savings() {
    const [goals, setGoals] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('savingsGoals')) || []
        } catch {
            return []
        }
    })

    const [goalName, setGoalName] = useState('')
    const [targetAmount, setTargetAmount] = useState('')
    const [savedAmount, setSavedAmount] = useState('')

    useEffect(() => {
        localStorage.setItem('savingsGoals', JSON.stringify(goals))
    }, [goals])

    const addGoal = (e) => {
        e.preventDefault()

        setGoals((previous) => [
            ...previous,
            {
                id: Date.now(),
                name: goalName,
                target: Number(targetAmount),
                saved: Number(savedAmount)
            }
        ])

        setGoalName('')
        setTargetAmount('')
        setSavedAmount('')
    }

    const deleteGoal = (id) => {
        setGoals((previous) => previous.filter((goal) => goal.id !== id))
    }

    return (
        <div className="content-grid">
            <section className="panel">
                <h3>Create Savings Goal</h3>
                <p>Set a target and track your progress.</p>

                <form onSubmit={addGoal}>
                    <label>Goal Name</label>
                    <input
                        type="text"
                        placeholder="e.g. New Laptop"
                        value={goalName}
                        onChange={(e) => setGoalName(e.target.value)}
                        required
                    />

                    <label>Target Amount (₹)</label>
                    <input
                        type="number"
                        min="1"
                        value={targetAmount}
                        onChange={(e) => setTargetAmount(e.target.value)}
                        required
                    />

                    <label>Already Saved (₹)</label>
                    <input
                        type="number"
                        min="0"
                        value={savedAmount}
                        onChange={(e) => setSavedAmount(e.target.value)}
                        required
                    />

                    <button type="submit" className="add-btn">
                        + Add Goal
                    </button>
                </form>
            </section>

            <section className="panel">
                <h3>My Savings Goals</h3>
                <p>Track your savings progress.</p>

                {goals.length === 0 ? (
                    <p className="budget-note">No savings goals added yet.</p>
                ) : (
                    goals.map((goal) => {
                        const percentage = goal.target > 0
                            ? (goal.saved / goal.target) * 100
                            : 0

                        return (
                            <div className="budget-item" key={goal.id}>
                                <div>
                                    <strong>{goal.name}</strong>
                                    <p>
                                        ₹ {goal.saved.toLocaleString('en-IN')} / ₹ {goal.target.toLocaleString('en-IN')}
                                    </p>

                                    <div className="progress">
                                        <div style={{
                                            width: `${Math.min(percentage, 100)}%`
                                        }} />
                                    </div>

                                    <small>{percentage.toFixed(1)}% completed</small>
                                </div>

                                <button
                                    className="delete-btn"
                                    onClick={() => deleteGoal(goal.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        )
                    })
                )}
            </section>
        </div>
    )
}

export default Savings
