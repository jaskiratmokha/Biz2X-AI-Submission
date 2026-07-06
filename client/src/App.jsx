import React, { useState, useEffect } from 'react'
import LoanForm from './components/LoanForm'
import RecommendationCard from './components/RecommendationCard'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [userToken, setUserToken] = useState('demo-user')

  useEffect(() => {
    // Initialize Google Translate
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,es,fr,de,it,pt,ru,ja,ko,zh-CN,ar,hi',
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
        },
        'google_translate_element'
      )
    }
    
    // Call init if script is already loaded
    if (window.google && window.google.translate) {
      window.googleTranslateElementInit()
    }
  }, [])

  const handleTranslate = () => {
    const element = document.getElementById('google_translate_element')
    if (element) {
      element.style.display = element.style.display === 'none' ? 'block' : 'none'
    }
  }

  return (
    <div className="app-wrapper">
      <div className="app-header">
        <div className="header-content">
          <h1>Biz2X Load Advisor Pvt</h1>
          <p className="subtitle">Enter your loan details to get a product recommendation, EMI estimate, and smart explanation.</p>
        </div>
        <button className="translate-btn" onClick={handleTranslate} title="Translate this page">
          🌐 Translate
        </button>
      </div>
      <div id="google_translate_element" style={{ display: 'none', marginBottom: '20px' }}></div>
      <div className="container">
        <LoanForm onResult={setResult} loading={loading} setLoading={setLoading} onUserTokenChange={setUserToken} />
        <RecommendationCard data={result} loading={loading} userToken={userToken} />
      </div>
    </div>
  )
}
