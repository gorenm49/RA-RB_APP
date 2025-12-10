import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Upload from './components/Upload';
import Results from './components/Results';
import Login from './components/Login';
import Signup from './components/Signup';
import PrivateRoute from './components/PrivateRoute';
import Sidebar from './components/Sidebar';
import History from './components/History';
import ResumeBuilder from './components/ResumeBuilder';
import MyResume from './components/MyResume';
import JobDescriptionAnalyzer from './components/JobDescriptionAnalyzer';
import { AuthProvider } from './context/AuthContext';
import './App.css';

import Header from './components/Header';

function App() {
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('analyze');

  const handleAnalysisComplete = (data) => {
    setResults(data);
  };

  const handleReset = () => {
    setResults(null);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setResults(null); // Reset results when switching tabs
  };

  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <div className="landing-page">
                      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />
                      <div className="main-content">
                        {activeTab === 'analyze' && (
                          !results ? (
                            <Upload onAnalysisComplete={handleAnalysisComplete} />
                          ) : (
                            <Results data={results} onReset={handleReset} />
                          )
                        )}
                        {activeTab === 'builder' && <ResumeBuilder />}
                        {activeTab === 'history' && <History />}
                        {activeTab === 'my-resume' && <MyResume />}
                        {activeTab === 'job-description' && <JobDescriptionAnalyzer />}
                      </div>
                    </div>
                  </PrivateRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
