import React, { useState } from 'react'
import LoanForm from './components/LoanForm'
import RecommendationCard from './components/RecommendationCard'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <div className="container">
      <h1>AI Loan Advisor</h1>
      <p className="subtitle">Enter your loan details to get a product recommendation, EMI estimate, and smart explanation.</p>
      <LoanForm onResult={setResult} loading={loading} setLoading={setLoading} />
      <RecommendationCard data={result} loading={loading} />
    </div>
  )
}
