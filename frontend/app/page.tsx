'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  HomeIcon, 
  UserGroupIcon, 
  CalendarIcon, 
  DocumentTextIcon,
  ExclamationTriangleIcon,
  BeakerIcon 
} from '@heroicons/react/24/outline';

export default function Home() {
  const [systemStatus] = useState({
    rest: 'operational',
    graphql: 'operational',
    soap: 'operational',
    grpc: 'operational',
    gateway: 'operational',
  });

  const services = [
    {
      title: 'Patient Management',
      description: 'Manage patient records using REST API',
      icon: UserGroupIcon,
      protocol: 'REST',
      color: 'bg-blue-500',
      link: '/patients',
      status: systemStatus.rest,
    },
    {
      title: 'Appointments',
      description: 'Schedule and manage appointments using GraphQL',
      icon: CalendarIcon,
      protocol: 'GraphQL',
      color: 'bg-purple-500',
      link: '/appointments',
      status: systemStatus.graphql,
    },
    {
      title: 'Medical Records',
      description: 'Access medical records using SOAP protocol',
      icon: DocumentTextIcon,
      protocol: 'SOAP',
      color: 'bg-green-500',
      link: '/medical-records',
      status: systemStatus.soap,
    },
    {
      title: 'Emergency Alerts',
      description: 'Real-time emergency alerts using gRPC',
      icon: ExclamationTriangleIcon,
      protocol: 'gRPC',
      color: 'bg-red-500',
      link: '/emergency',
      status: systemStatus.grpc,
    },
  ];

  const stats = [
    { label: 'Active Patients', value: '6', change: '+2 this week' },
    { label: 'Appointments Today', value: '4', change: '2 scheduled' },
    { label: 'Doctors Available', value: '4', change: 'All specializations' },
    { label: 'Emergency Alerts', value: '2', change: '1 critical' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BeakerIcon className="h-10 w-10 text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Smart Healthcare Platform</h1>
                <p className="text-sm text-gray-500 mt-1">Microservices Architecture - SOA Academic Project</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                System Online
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Protocol Architecture */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Microservices Architecture</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="font-bold text-blue-700">REST API</div>
              <div className="text-sm text-gray-600 mt-1">Port 8001</div>
              <div className="text-xs text-gray-500 mt-1">Patient Service</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="font-bold text-yellow-700">SOAP</div>
              <div className="text-sm text-gray-600 mt-1">Port 8002</div>
              <div className="text-xs text-gray-500 mt-1">Medical Records</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="font-bold text-purple-700">GraphQL</div>
              <div className="text-sm text-gray-600 mt-1">Port 8003</div>
              <div className="text-xs text-gray-500 mt-1">Appointments</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="font-bold text-red-700">gRPC</div>
              <div className="text-sm text-gray-600 mt-1">Port 8004</div>
              <div className="text-xs text-gray-500 mt-1">Emergency Alerts</div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
            <div className="font-bold text-gray-700">API Gateway</div>
            <div className="text-sm text-gray-600 mt-1">Port 8000 - Unified Access Point</div>
          </div>
        </div>

        {/* Services Grid */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Link
                key={index}
                href={service.link}
                className="card hover:scale-105 transform transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-start space-x-4">
                  <div className={`${service.color} p-3 rounded-lg`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold text-gray-900">{service.title}</h3>
                      {service.status === 'operational' && (
                        <span className="badge-success">Active</span>
                      )}
                      {service.status === 'partial' && (
                        <span className="badge-warning">Partial</span>
                      )}
                    </div>
                    <p className="text-gray-600 mt-2">{service.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        {service.protocol}
                      </span>
                      <span className="text-primary-600 text-sm font-medium">
                        View Details →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="mt-12 card bg-gradient-to-r from-primary-50 to-purple-50">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Academic Project</h3>
            <p className="text-gray-600 mb-4">
              Demonstrates Service-Oriented Architecture using 4 different protocols
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center">
                <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                REST API
              </div>
              <div className="flex items-center">
                <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
                SOAP
              </div>
              <div className="flex items-center">
                <span className="w-3 h-3 bg-purple-500 rounded-full mr-2"></span>
                GraphQL
              </div>
              <div className="flex items-center">
                <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                gRPC
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
