
import { createContext, useContext } from 'react'

const CurrencyContext = createContext({
    currency: 'INR',
    formatCurrency: (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`
})

export function CurrencyProvider({ currency, children }) {
    const symbols = {
        INR: '₹',
        USD: '$',
        EUR: '€',
        GBP: '£'
    }

    const formatCurrency = (amount) => {
        const value = Number(amount || 0)
        const symbol = symbols[currency] || '₹'

        return `${symbol}${value.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`
    }

    return (
        <CurrencyContext.Provider value={{ currency, formatCurrency }}>
            {children}
        </CurrencyContext.Provider>
    )
}

export function useCurrency() {
    return useContext(CurrencyContext)
}
