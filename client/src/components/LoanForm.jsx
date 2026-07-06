import React, { useState } from 'react'
import axios from 'axios'

export default function LoanForm({ onResult, loading, setLoading }) {
  const [form, setForm] = useState({
    loanAmount: '',
    income: '',
    existingEmi: '',
    employmentType: 'Salaried',
    purpose: '',
    tenure: '',
    riskProfile: 'medium',
    userToken: 'demo-user'
  })
  const [fileBase64, setFileBase64] = useState(null)
  const [fileMediaType, setFileMediaType] = useState(null)
  const [fileName, setFileName] = useState('')
  const [metadataField, setMetadataField] = useState('')
  const [error, setError] = useState('')

  function update(k, v) {
    setForm((s) => ({ ...s, [k]: v }))
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    const { loanAmount, income, tenure } = form
    if (!loanAmount || !income || !tenure) return setError('Please fill required fields')

    setLoading(true)
    try {
      const body = {
        loanAmount: Number(form.loanAmount),
        income: Number(form.income),
        existingEmi: Number(form.existingEmi || 0),
        employmentType: form.employmentType,
        purpose: form.purpose,
        tenure: Number(form.tenure),
        riskProfile: form.riskProfile
      }
      if (fileBase64) {
        if (fileMediaType === 'application/pdf') body.pdfBase64 = fileBase64
        else { body.imageBase64 = fileBase64; body.imageMediaType = fileMediaType }
      }
      if (metadataField) {
        try { body.metadata = JSON.parse(metadataField) } catch (e) { body.metadata = metadataField }
      }

      const resp = await axios.post('http://localhost:4000/recommend', body, {
        headers: { Authorization: `Bearer ${form.userToken}` }
      })
      onResult(resp.data)
    } catch (err) {
      console.error(err)
      setError('Failed to get recommendation')
    } finally {
      setLoading(false)
    }
  }

  function handleFile(e) {
    const f = e.target.files && e.target.files[0]
    if (!f) {
      setFileName('')
      return
    }
    setFileName(f.name)
    const reader = new FileReader()
    reader.onload = () => {
      const data = reader.result
      const parts = String(data).split(',')
      setFileBase64(parts[1] || parts[0])
      setFileMediaType(f.type)
    }
    reader.readAsDataURL(f)
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="form-section">
        <h2>Loan details</h2>
        <div className="row two-column">
          <div>
            <label>Loan Amount</label>
            <input type="number" value={form.loanAmount} onChange={(e) => update('loanAmount', e.target.value)} />
          </div>
          <div>
            <label>Monthly Income</label>
            <input type="number" value={form.income} onChange={(e) => update('income', e.target.value)} />
          </div>
        </div>
      </div>
      <div className="row two-column">
        <div>
          <label>Existing EMI</label>
          <input type="number" value={form.existingEmi} onChange={(e) => update('existingEmi', e.target.value)} />
        </div>
        <div>
          <label>Employment Type</label>
          <select value={form.employmentType} onChange={(e) => update('employmentType', e.target.value)}>
            <option>Salaried</option>
            <option>Self-employed</option>
          </select>
        </div>
      </div>
      <div className="row two-column">
        <div>
          <label>Loan Purpose</label>
          <input value={form.purpose} onChange={(e) => update('purpose', e.target.value)} />
        </div>
        <div>
          <label>Risk Profile</label>
          <select value={form.riskProfile} onChange={(e) => update('riskProfile', e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
      <div className="row two-column">
        <div>
          <label>User</label>
          <select value={form.userToken} onChange={(e) => update('userToken', e.target.value)}>
            <option value="demo-user">Demo User</option>
            <option value="biz-user">Business User</option>
          </select>
        </div>
        <div>
          <label>Preferred Tenure (months)</label>
          <input type="number" value={form.tenure} onChange={(e) => update('tenure', e.target.value)} />
        </div>
      </div>
      <div className="row">
        <label>Attach PDF / Image (optional)</label>
        <input type="file" accept=".pdf,image/*" onChange={handleFile} />
      </div>
      <div className="row">
        <label>Metadata (optional, JSON)</label>
        <input value={metadataField} onChange={(e) => setMetadataField(e.target.value)} placeholder='{"client":"test"}' />
        <p className="note">Optional underwriting context in JSON, e.g. clientId, branch, or purpose metadata.</p>
      </div>
      {fileName && <p className="file-tag">Selected attachment: {fileName}</p>}
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
            Calculating...
          </>
        ) : (
          'Get Recommendation'
        )}
      </button>
    </form>
  )
}
