'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, DocumentTextIcon, PlusIcon } from '@heroicons/react/24/outline';
import { patientApi } from '@/lib/api';

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  medical_id: string;
}

interface MedicalRecord {
  id: number;
  visit_date: string;
  diagnosis: string;
  treatment: string;
}

export default function MedicalRecordsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [patientName, setPatientName] = useState<string>('');
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newTreatment, setNewTreatment] = useState('');
  const [doctorId, setDoctorId] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchMedicalRecords(selectedPatient);
    }
  }, [selectedPatient]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await patientApi.getAll();
      setPatients(response.data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicalRecords = async (patientId: number) => {
    try {
      setLoadingRecords(true);
      setError(null);
      
      // Call our Next.js API route (server-side proxy to SOAP service)
      const response = await fetch('/api/soap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ patientId }),
      });

      const result = await response.json();
      
      if (result.success) {
        setMedicalRecords(result.records || []);
        setPatientName(result.patient_name || '');
      } else {
        setError(result.error || 'Failed to fetch records');
        setMedicalRecords([]);
      }
    } catch (error) {
      console.error('Error fetching medical records:', error);
      setError('Failed to connect to SOAP service');
      setMedicalRecords([]);
    } finally {
      setLoadingRecords(false);
    }
  };

  const handleAddRecord = async () => {
    if (!selectedPatient || !newDiagnosis.trim() || !newTreatment.trim()) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await fetch('/api/soap/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientId: selectedPatient,
          doctorId,
          diagnosis: newDiagnosis,
          treatment: newTreatment,
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Close modal and refresh records
        setShowAddModal(false);
        setNewDiagnosis('');
        setNewTreatment('');
        await fetchMedicalRecords(selectedPatient);
      } else {
        setError(result.error || 'Failed to add record');
      }
    } catch (error) {
      console.error('Error adding record:', error);
      setError('Failed to add medical record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4">
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-gray-600 mt-2">SOAP Protocol - XML-based Web Services</p>
        </div>

        {/* Service Info Card */}
        <div className="card mb-8">
          <div className="flex items-start space-x-4">
            <DocumentTextIcon className="h-12 w-12 text-blue-600 flex-shrink-0" />
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">SOAP Service Information</h2>
              <p className="text-gray-600 mb-4">
                The SOAP service demonstrates XML-based web services for medical records management.
                SOAP (Simple Object Access Protocol) is a protocol for exchanging structured information.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Available Operations</h3>
                  <ul className="space-y-1 text-sm text-blue-800">
                    <li>• GetMedicalRecord - Retrieve patient records</li>
                    <li>• AddDiagnosis - Add new diagnosis</li>
                  </ul>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">Service Details</h3>
                  <p className="text-sm text-green-800">
                    <strong>Port:</strong> 8002<br/>
                    <strong>Protocol:</strong> SOAP 1.1<br/>
                    <strong>Format:</strong> XML
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Selection */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Patient</h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {patients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatient(patient.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    selectedPatient === patient.id
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <div className="font-semibold text-gray-900">
                    {patient.first_name} {patient.last_name}
                  </div>
                  <div className="text-sm text-gray-600">{patient.medical_id}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Medical Records Display */}
        {selectedPatient && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Medical Records</h2>
                {patientName && (
                  <p className="text-gray-600 text-sm mt-1">Patient: {patientName}</p>
                )}
              </div>
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn-secondary flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Record
              </button>
            </div>

            {loadingRecords ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <p className="text-gray-600 mt-4">Loading medical records via SOAP...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800">{error}</p>
              </div>
            ) : medicalRecords.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No medical records found for this patient</p>
                <p className="text-sm text-gray-500 mt-2">SOAP service returned empty records</p>
              </div>
            ) : (
              <div className="space-y-4">
                {medicalRecords.map((record) => (
                  <div key={record.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 rounded-full p-2">
                          <DocumentTextIcon className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">Visit Record #{record.id}</h3>
                          <p className="text-sm text-gray-600">
                            {new Date(record.visit_date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Diagnosis</h4>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded">{record.diagnosis}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Treatment</h4>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded">{record.treatment}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-500">
                        <span className="font-semibold">Protocol:</span> SOAP/XML • 
                        <span className="font-semibold ml-2">Service:</span> Medical Records Service (Port 8002)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add Record Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Add Medical Record</h3>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Doctor
                  </label>
                  <select
                    value={doctorId}
                    onChange={(e) => setDoctorId(Number(e.target.value))}
                    className="input"
                  >
                    <option value={2}>Dr. Sami Jemli</option>
                    <option value={3}>Dr. Fatma Mhiri</option>
                    <option value={4}>Dr. Ahmed Mansour</option>
                    <option value={5}>Dr. Salma Gharbi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Diagnosis
                  </label>
                  <textarea
                    value={newDiagnosis}
                    onChange={(e) => setNewDiagnosis(e.target.value)}
                    className="input"
                    rows={3}
                    placeholder="Enter diagnosis..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Treatment
                  </label>
                  <textarea
                    value={newTreatment}
                    onChange={(e) => setNewTreatment(e.target.value)}
                    className="input"
                    rows={3}
                    placeholder="Enter treatment plan..."
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setNewDiagnosis('');
                    setNewTreatment('');
                    setError(null);
                  }}
                  className="btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddRecord}
                  className="btn-primary"
                  disabled={submitting || !newDiagnosis.trim() || !newTreatment.trim()}
                >
                  {submitting ? 'Adding...' : 'Add Record via SOAP'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
