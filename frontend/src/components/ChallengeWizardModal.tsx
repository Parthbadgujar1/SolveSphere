import React, { useState } from 'react';

interface WizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newChallenge: any) => void;
}

export const ChallengeWizardModal: React.FC<WizardProps> = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('Pune');
  const [locality, setLocality] = useState('');
  const [affectedPopulation, setAffectedPopulation] = useState(100);
  const [severityLevel, setSeverityLevel] = useState('MODERATE');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [resultData, setResultData] = useState<any>(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 1 && (!title.trim() || !description.trim())) {
      setError('Please provide a title and description for the problem.');
      return;
    }
    setError('');
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          district,
          locality,
          affected_population: affectedPopulation,
          severity_level: severityLevel,
          is_anonymous: isAnonymous
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Submission failed');
      setResultData(data);
      setStep(4);
      onSuccess(data);
    } catch (e: any) {
      setError(e.message || 'Submission error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: 1, label: 'Problem Details', short: 'Details' },
    { num: 2, label: 'Location & Privacy', short: 'Location' },
    { num: 3, label: 'Impact & Options', short: 'Impact' },
    { num: 4, label: 'Confirmation', short: 'Done' },
  ];

  return (
    <div className="gov-modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="gov-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gov-modal-header">
          <h2 id="modal-title" className="gov-modal-title">Report a Societal Problem</h2>
          <button onClick={onClose} className="p-1 text-gov-gray-500 hover:text-gov-gray-700" aria-label="Close modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Progress Stepper */}
        <div className="px-4 py-3 border-b border-gov-gray-200 bg-gov-gray-50">
          <div className="flex items-center justify-between">
            {steps.map((s) => (
              <div key={s.num} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  step === s.num
                    ? 'bg-gov-saffron text-gov-navy'
                    : step > s.num
                    ? 'bg-gov-green text-white'
                    : 'bg-gov-gray-200 text-gov-gray-400'
                }`}>
                  {step > s.num ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  ) : s.num}
                </div>
                <span className="text-xs font-medium text-gov-gray-600 hidden sm:inline ml-1">{s.short}</span>
                {s.num < 4 && <span className="w-12 h-0.5 bg-gov-gray-200 mx-1" />}
              </div>
            ))}
          </div>
        </div>

        <div className="gov-modal-body">
          {error && <div className="gov-alert gov-alert-error" role="alert">{error}</div>}

          {/* Step 1: Problem Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="gov-page-title text-lg">Step 1: Problem Details</h3>
              <div className="gov-form-group">
                <label htmlFor="title" className="gov-label">Problem Title <span className="text-gov-red">*</span></label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Severe Urban Flooding Near ABC School"
                  className="gov-input"
                  required
                  maxLength={200}
                />
              </div>
              <div className="gov-form-group">
                <label htmlFor="description" className="gov-label">Detailed Description <span className="text-gov-red">*</span></label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what happens, affected community members, recurrence..."
                  className="gov-textarea"
                  required
                  maxLength={2000}
                />
              </div>
            </div>
          )}

          {/* Step 2: Location & Privacy */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="gov-page-title text-lg">Step 2: Location & Privacy</h3>
              <div className="gov-form-group">
                <label htmlFor="district" className="gov-label">District <span className="text-gov-red">*</span></label>
                <select
                  id="district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="gov-select"
                >
                  {['Pune', 'Mumbai Urban', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="gov-form-group">
                <label htmlFor="locality" className="gov-label">Locality / Landmark</label>
                <input
                  id="locality"
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g., Sector 4, Near School Gate"
                  className="gov-input"
                />
              </div>
              <div className="gov-alert gov-alert-info" role="note">
                <strong>Location Privacy Guarantee:</strong> Public endpoints display approximate locality only. 
                Exact GPS coordinates are strictly masked from public API responses per privacy principles.
              </div>
            </div>
          )}

          {/* Step 3: Impact & Options */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="gov-page-title text-lg">Step 3: Affected Population & Options</h3>
              <div className="gov-form-group">
                <label htmlFor="population" className="gov-label">Estimated Affected Population</label>
                <input
                  id="population"
                  type="number"
                  min="1"
                  value={affectedPopulation}
                  onChange={(e) => setAffectedPopulation(Number(e.target.value) || 1)}
                  className="gov-input"
                />
              </div>
              <div className="gov-form-group">
                <label htmlFor="severity" className="gov-label">Severity Level</label>
                <select
                  id="severity"
                  value={severityLevel}
                  onChange={(e) => setSeverityLevel(e.target.value)}
                  className="gov-select"
                >
                  <option value="LOW">Low Impact</option>
                  <option value="MODERATE">Moderate Impact</option>
                  <option value="HIGH">High Urgency</option>
                  <option value="SEVERE">Severe Danger / Safety Risk</option>
                </select>
              </div>
              <div className="gov-form-group">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    id="anon"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="gov-checkbox"
                  />
                  <span className="text-sm text-gov-gray-700">Submit as Anonymous Report (hides identity details internally)</span>
                </label>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation */}
          {step === 4 && resultData && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-gov-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#138808" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h3 className="text-xl font-bold text-gov-navy">Report Submitted Successfully</h3>
              <p className="text-gov-gray-600">Your challenge has been recorded and sent for AI analysis.</p>
              <div className="gov-card">
                <div className="gov-card-body space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gov-gray-600">Public Code:</span><strong className="text-gov-saffron">{resultData.public_code}</strong></div>
                  <div className="flex justify-between"><span className="text-gov-gray-600">AI Domain:</span><strong>{resultData.domain}</strong></div>
                  <div className="flex justify-between"><span className="text-gov-gray-600">AI Priority:</span><strong className="text-gov-red">{resultData.ai_priority_recommended}</strong></div>
                </div>
              </div>
              {resultData.duplicates_found && resultData.duplicates_found.length > 0 && (
                <div className="gov-alert gov-alert-warning" role="alert">
                  <strong>Semantic Duplicates Detected:</strong>
                  <ul className="list-disc list-inside mt-1 text-sm">
                    {resultData.duplicates_found.map((dup: any) => (
                      <li key={dup.challenge_id}>{dup.public_code}: {dup.title} ({(dup.similarity * 100).toFixed(0)}% match)</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="gov-modal-footer">
          {step > 1 && (
            <button onClick={handleBack} className="btn-gov btn-gov-outline" disabled={loading}>
              Back
            </button>
          )}
          {step < 3 && (
            <button onClick={handleNext} className="btn-gov btn-gov-primary" disabled={loading}>
              Continue
            </button>
          )}
          {step === 3 && (
            <button onClick={handleSubmit} className="btn-gov btn-gov-primary" disabled={loading}>
              {loading ? 'Analyzing with AI...' : 'Submit Challenge'}
            </button>
          )}
          {step === 4 && (
            <button onClick={onClose} className="btn-gov btn-gov-primary">
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};