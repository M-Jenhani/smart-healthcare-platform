import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Patient Service (REST)
export const patientService = {
  getAll: (params?: any) => apiClient.get('/api/patients', { params }),
  getById: (id: number) => apiClient.get(`/api/patients/${id}`),
  create: (data: any) => apiClient.post('/api/patients', data),
  update: (id: number, data: any) => apiClient.put(`/api/patients/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/patients/${id}`),
  getStats: () => apiClient.get('/api/patients/stats'),
};

// Medical Records Service (SOAP via API Gateway)
export const medicalRecordsService = {
  getByPatientId: (patientId: number) => apiClient.get(`/api/medical-records/${patientId}`),
  addDiagnosis: (data: any) => apiClient.post('/api/medical-records/diagnosis', data),
};

// Appointment Service (GraphQL via API Gateway)
export const appointmentService = {
  query: (query: string, variables?: any) => 
    apiClient.post('/api/appointments', { query, variables }),
  
  getAppointments: (patientId?: number, doctorId?: number, status?: string) => {
    const query = `
      query GetAppointments($patientId: Int, $doctorId: Int, $status: String) {
        appointments(patientId: $patientId, doctorId: $doctorId, status: $status) {
          success
          appointments {
            id
            patientId
            doctorId
            appointmentDate
            appointmentTime
            status
            reason
            patientName
            doctorName
            doctorSpecialization
          }
          total
        }
      }
    `;
    return apiClient.post('/api/appointments', {
      query,
      variables: { patientId, doctorId, status }
    });
  },

  bookAppointment: (input: any) => {
    const mutation = `
      mutation BookAppointment($input: BookAppointmentInput!) {
        bookAppointment(input: $input) {
          success
          message
          appointment {
            id
            appointmentDate
            appointmentTime
            status
          }
        }
      }
    `;
    return apiClient.post('/api/appointments', { query: mutation, variables: { input } });
  },

  cancelAppointment: (appointmentId: number) => {
    const mutation = `
      mutation CancelAppointment($appointmentId: Int!) {
        cancelAppointment(appointmentId: $appointmentId) {
          success
          message
        }
      }
    `;
    return apiClient.post('/api/appointments', {
      query: mutation,
      variables: { appointmentId }
    });
  },

  getDoctors: (specialization?: string) => {
    const query = `
      query GetDoctors($specialization: String) {
        doctors(specialization: $specialization) {
          id
          doctorId
          firstName
          lastName
          specialization
          phone
          email
          officeLocation
          consultationFee
        }
      }
    `;
    return apiClient.post('/api/appointments', {
      query,
      variables: { specialization }
    });
  },

  getAvailableSlots: (doctorId: number, date: string) => {
    const query = `
      query GetAvailableSlots($doctorId: Int!, $date: String!) {
        availableSlots(doctorId: $doctorId, date: $date) {
          date
          time
          available
          doctorId
          doctorName
        }
      }
    `;
    return apiClient.post('/api/appointments', {
      query,
      variables: { doctorId, date }
    });
  },
};

// Emergency Service (gRPC via API Gateway)
export const emergencyService = {
  sendAlert: (data: any) => apiClient.post('/api/emergency/alert', data),
  requestAmbulance: (data: any) => apiClient.post('/api/emergency/ambulance', data),
};

// Orchestrator Service
export const orchestratorService = {
  patientVisit: (data: any) => apiClient.post('/api/orchestrator/patient-visit', data),
  patientDashboard: (patientId: number) => apiClient.get(`/api/orchestrator/patient-dashboard/${patientId}`),
  emergencyResponse: (data: any) => apiClient.post('/api/orchestrator/emergency-response', data),
};

// Health Check
export const healthCheck = () => apiClient.get('/health');

export default apiClient;
