import React from 'react'

export default function RecommendationCard({ data, loading }) {
  if (loading) return (
    <div className="card loading-card">
      <div className="spinner-ring" />
      <p>Calculating recommendation...</p>
    </div>
  )
  if (!data) return null
  const ai = data.aiExplanation || {}
  const summary = typeof ai === 'string' ? ai : ai.summary || ''
  const pros = (ai.pros && Array.isArray(ai.pros)) ? ai.pros : []
  const cons = (ai.cons && Array.isArray(ai.cons)) ? ai.cons : []
  const tenureNote = ai.tenure_note || ai.tenureNote || ''

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2>Recommendation</h2>
          <p className="card-subtitle">Approved loan option tailored to your profile</p>
        </div>
        <span className="product-pill">{data.product}</span>
      </div>
      <div className="result-grid">
        <div className="result-item">
          <span className="label">Interest rate</span>
          <strong>{data.interestRate}%</strong>
        </div>
        <div className="result-item">
          <span className="label">Estimated EMI</span>
          <strong>{data.emi}</strong>
        </div>
        <div className="result-item">
          <span className="label">Total repayment</span>
          <strong>{data.totalRepayment}</strong>
        </div>
      </div>
      <div className="detail-row">
        <span className="label">Total interest</span>
        <strong>{data.totalInterest}</strong>
      </div>

      <h3>Why this option</h3>
      <p>{summary}</p>

      {pros.length > 0 && (
        <div>
          <strong>Pros</strong>
          <ul>{pros.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      )}

      {cons.length > 0 && (
        <div>
          <strong>Cons</strong>
          <ul>{cons.map((c, i) => <li key={i}>{c}</li>)}</ul>
        </div>
      )}

      {tenureNote && (
        <div>
          <strong>Tenure Note</strong>
          <p>{tenureNote}</p>
        </div>
      )}

      <p className="disclaimer">{data.disclaimer}</p>
    </div>
  )
}
