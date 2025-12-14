'use client';

import { useEffect, useState } from 'react';
import { healthCheck, patientService, orchestratorService } from '@/lib/api';
import { FaUserMd, FaHospital, FaAmbulance, FaCalendarAlt } from 'react-icons/fa';

export default function Home() {
  const [health, setHealth] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [healthRes, statsRes] = await Promise.all([
        healthCheck(),
        patientService.getStats()
      ]);
      setHealth(healthRes.data);
      setStats(statsRes.data.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Welcome to Smart Healthcare Platform
        </h1>
        <p className="text-gray-600 text-lg">
          A comprehensive healthcare management system demonstrating Service-Oriented Architecture
          with REST, SOAP, GraphQL, and gRPC microservices.
        </p>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">System Status</h2>
        {health && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(health.data.services || {}).map(([service, status]: [string, any]) => (
              <div key={service} className="p-4 border rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium capitalize">
                    {service.replace('_', ' ')}
                  </span>
                  <span className={`px-2 py-1 rounded text-sm ${
                    status === 'healthy' ? 'bg-green-100 text-green-800' :
                    status === 'unhealthy' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Statistics */}
      {stats && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Platform Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-6 rounded-lg">
              <FaUserMd className="text-4xl text-blue-600 mb-2" />
              <h3 className="text-lg font-semibold text-gray-700">Total Patients</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.total_patients}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-lg">
              <FaCalendarAlt className="text-4xl text-green-600 mb-2" />
              <h3 className="text-lg font-semibold text-gray-700">Male Patients</h3>
              <p className="text-3xl font-bold text-green-600">
                {stats.gender_distribution?.male || 0}
              </p>
            </div>
            <div className="bg-purple-50 p-6 rounded-lg">
              <FaHospital className="text-4xl text-purple-600 mb-2" />
              <h3 className="text-lg font-semibold text-gray-700">Female Patients</h3>
              <p className="text-3xl font-bold text-purple-600">
                {stats.gender_distribution?.female || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Services Overview */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">Available Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="text-xl font-semibold mb-2 text-blue-600">
              Patient Management (REST)
            </h3>
            <p className="text-gray-600">
              Manage patient records, demographics, and contact information using RESTful API.
            </p>
            <a href="/patients" className="text-blue-600 hover:underline mt-2 inline-block">
              View Patients →
            </a>
          </div>

          <div className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="text-xl font-semibold mb-2 text-green-600">
              Medical Records (SOAP)
            </h3>
            <p className="text-gray-600">
              Access medical history, diagnoses, prescriptions, and lab results via SOAP service.
            </p>
          </div>

          <div className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="text-xl font-semibold mb-2 text-purple-600">
              Appointments (GraphQL)
            </h3>
            <p className="text-gray-600">
              Book, manage, and track appointments with flexible GraphQL queries.
            </p>
            <a href="/appointments" className="text-purple-600 hover:underline mt-2 inline-block">
              View Appointments →
            </a>
          </div>

          <div className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="text-xl font-semibold mb-2 text-red-600">
              Emergency Alerts (gRPC)
            </h3>
            <p className="text-gray-600">
              Fast, real-time emergency response system with ambulance dispatch via gRPC.
            </p>
            <a href="/emergency" className="text-red-600 hover:underline mt-2 inline-block">
              Emergency Dashboard →
            </a>
          </div>
        </div>
      </div>

      {/* Architecture Info */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">Architecture Highlights</h2>
        <ul className="space-y-2">
          <li className="flex items-start">
            <span className="mr-2">✓</span>
            <span>Microservices architecture with service-oriented design</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">✓</span>
            <span>Multiple protocols: REST, SOAP, GraphQL, and gRPC</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">✓</span>
            <span>Centralized API Gateway for unified access</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">✓</span>
            <span>Service Orchestrator for complex workflows</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">✓</span>
            <span>Docker containerization for easy deployment</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">✓</span>
            <span>PostgreSQL database with SQLAlchemy ORM</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
