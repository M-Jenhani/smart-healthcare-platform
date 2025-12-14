'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, ExclamationTriangleIcon, BellAlertIcon } from '@heroicons/react/24/outline';
import { patientApi } from '@/lib/api';

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  medical_id: string;
}

interface Alert {
  id: number;
  patientId: number;
  patientName: string;
  alertType: string;
  severity: string;
  location: string;
  description: string;
  status: string;
  createdAt: string;
}

export default function EmergencyPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    alertType: 'Medical Emergency',
    severity: 'High',
    location: '',
    description: '',
  });

  useEffect(() => {
    fetchPatients();
  }, []);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create a simulated alert for demo purposes
    const patient = patients.find(p => p.id === parseInt(formData.patientId));
    const newAlert: Alert = {
      id: Date.now(),
      patientId: parseInt(formData.patientId),
      patientName: patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown',
      alertType: formData.alertType,
      severity: formData.severity,
      location: formData.location || 'Not specified',
      description: formData.description,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    
    setAlerts([newAlert, ...alerts]);
    setShowForm(false);
    setFormData({
      patientId: '',
      alertType: 'Medical Emergency',
      severity: 'High',
      location: '',
      description: '',
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4">
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Emergency Alerts</h1>
              <p className="text-gray-600 mt-2">gRPC Protocol - High-Performance Streaming</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn-primary inline-flex items-center bg-red-600 hover:bg-red-700"
            >
              <BellAlertIcon className="h-5 w-5 mr-2" />
              {showForm ? 'Cancel' : 'New Alert'}
            </button>
          </div>
        </div>

        {/* Service Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <ExclamationTriangleIcon className="h-12 w-12 text-red-600 mb-3" />
            <h3 className="text-lg font-semibold text-red-900 mb-2">gRPC Service</h3>
            <p className="text-sm text-red-800">
              High-performance RPC framework using Protocol Buffers for efficient communication
            </p>
          </div>
          <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center space-x-2 mb-3">
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              <h3 className="text-lg font-semibold text-green-900">Response Time</h3>
            </div>
            <p className="text-2xl font-bold text-green-900">&lt; 50ms</p>
            <p className="text-sm text-green-800">Average latency</p>
          </div>
          <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Service Info</h3>
            <p className="text-sm text-blue-800">
              <strong>Port:</strong> 8004<br/>
              <strong>Protocol:</strong> gRPC<br/>
              <strong>Format:</strong> Protobuf
            </p>
          </div>
        </div>

        {/* Alert Form */}
        {showForm && (
          <div className="card mb-8 border-2 border-red-300">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <BellAlertIcon className="h-6 w-6 text-red-600 mr-2" />
              Create Emergency Alert
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Patient *</label>
                  <select
                    required
                    className="input-field"
                    value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                  >
                    <option value="">Select a patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.first_name} {patient.last_name} - {patient.medical_id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Alert Type *</label>
                  <select
                    required
                    className="input-field"
                    value={formData.alertType}
                    onChange={(e) => setFormData({ ...formData, alertType: e.target.value })}
                  >
                    <option value="Medical Emergency">Medical Emergency</option>
                    <option value="Cardiac Arrest">Cardiac Arrest</option>
                    <option value="Respiratory Distress">Respiratory Distress</option>
                    <option value="Fall Detection">Fall Detection</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Severity *</label>
                  <select
                    required
                    className="input-field"
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Room 302, Building A"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <textarea
                  required
                  rows={4}
                  className="input-field"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the emergency situation..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary bg-red-600 hover:bg-red-700">
                  Send Alert
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Alerts */}
        {alerts.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <BellAlertIcon className="h-6 w-6 text-red-600 mr-2" />
              Active Emergency Alerts ({alerts.length})
            </h2>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className={`p-4 rounded-lg border-2 ${getSeverityColor(alert.severity)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-lg">{alert.alertType}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          {alert.status}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><strong>Patient:</strong> {alert.patientName} (ID: {alert.patientId})</p>
                        <p><strong>Location:</strong> {alert.location}</p>
                        <p><strong>Description:</strong> {alert.description}</p>
                        <p className="text-gray-600"><strong>Created:</strong> {formatDateTime(alert.createdAt)}</p>
                      </div>
                    </div>
                    <ExclamationTriangleIcon className="h-8 w-8 text-red-600 flex-shrink-0 ml-4" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> This is a simulated demo. In production, alerts would be sent to the gRPC service on port 8004 
                and stored in the database. The gRPC service provides real-time, high-performance communication ideal for emergency systems.
              </p>
            </div>
          </div>
        )}

        {/* gRPC Operations Info */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available gRPC Operations</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-red-50 rounded-lg">
              <h3 className="font-semibold text-red-900 mb-2">SendEmergencyAlert</h3>
              <p className="text-sm text-red-800 mb-3">
                Create and dispatch new emergency alerts with patient details, alert type, and severity level.
              </p>
              <span className="text-xs bg-red-200 text-red-900 px-2 py-1 rounded">Unary RPC</span>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <h3 className="font-semibold text-orange-900 mb-2">GetPatientAlerts</h3>
              <p className="text-sm text-orange-800 mb-3">
                Retrieve complete emergency alert history for a specific patient including status.
              </p>
              <span className="text-xs bg-orange-200 text-orange-900 px-2 py-1 rounded">Unary RPC</span>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-semibold text-yellow-900 mb-2">UpdateAlertStatus</h3>
              <p className="text-sm text-yellow-800 mb-3">
                Modify alert status to track resolution progress (Active, In Progress, Resolved).
              </p>
              <span className="text-xs bg-yellow-200 text-yellow-900 px-2 py-1 rounded">Unary RPC</span>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Technical Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div>
                <p><strong>Endpoint:</strong> localhost:8004</p>
                <p><strong>Protocol:</strong> gRPC over HTTP/2</p>
                <p><strong>Serialization:</strong> Protocol Buffers (protobuf)</p>
              </div>
              <div>
                <p><strong>Definition File:</strong> emergency.proto</p>
                <p><strong>Features:</strong> Binary encoding, type safety</p>
                <p><strong>Performance:</strong> 5-10x faster than REST</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
