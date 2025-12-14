import axios from 'axios';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:8000';
const REST_API_URL = process.env.NEXT_PUBLIC_REST_API_URL || 'http://localhost:8001';
const GRAPHQL_API_URL = process.env.NEXT_PUBLIC_GRAPHQL_API_URL || 'http://localhost:8003';

// REST API - Patients
export const patientApi = {
  getAll: async () => {
    const response = await axios.get(`${REST_API_URL}/api/patients`);
    return response.data;
  },
  getById: async (id: number) => {
    const response = await axios.get(`${REST_API_URL}/api/patients/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await axios.post(`${REST_API_URL}/api/patients`, data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await axios.put(`${REST_API_URL}/api/patients/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await axios.delete(`${REST_API_URL}/api/patients/${id}`);
    return response.data;
  },
};

// GraphQL API - Appointments
export const appointmentApi = {
  getAll: async () => {
    const query = `
      query {
        appointments {
          id
          patientId
          doctorId
          appointmentDate
          appointmentTime
          reason
          status
        }
      }
    `;
    const response = await axios.post(`${GRAPHQL_API_URL}/graphql`, { query });
    return response.data.data.appointments;
  },
  getDoctors: async () => {
    const query = `
      query {
        doctors {
          id
          firstName
          lastName
          specialization
        }
      }
    `;
    const response = await axios.post(`${GRAPHQL_API_URL}/graphql`, { query });
    return response.data.data.doctors;
  },
  book: async (input: any) => {
    const mutation = `
      mutation BookAppointment($input: BookAppointmentInput!) {
        bookAppointment(input: $input) {
          id
          patientId
          doctorId
          appointmentDate
          appointmentTime
          reason
          status
        }
      }
    `;
    const response = await axios.post(`${GRAPHQL_API_URL}/graphql`, {
      query: mutation,
      variables: { input },
    });
    return response.data.data.bookAppointment;
  },
};

// SOAP API - Medical Records
export const medicalRecordsApi = {
  getRecord: async (patientId: number) => {
    const response = await axios.post(`${API_GATEWAY_URL}/soap/medical-records`, {
      operation: 'GetMedicalRecord',
      patientId,
    });
    return response.data;
  },
  addDiagnosis: async (data: { patientId: number; doctorId: number; diagnosis: string; treatment: string }) => {
    const response = await axios.post(`${API_GATEWAY_URL}/soap/medical-records`, {
      operation: 'AddDiagnosis',
      ...data,
    });
    return response.data;
  },
};

// gRPC API - Emergency Alerts
export const emergencyApi = {
  sendAlert: async (data: { patientId: number; alertType: string; severity: string; location: string; description: string }) => {
    const response = await axios.post(`${API_GATEWAY_URL}/grpc/emergency`, {
      operation: 'SendEmergencyAlert',
      ...data,
    });
    return response.data;
  },
  getPatientAlerts: async (patientId: number) => {
    const response = await axios.post(`${API_GATEWAY_URL}/grpc/emergency`, {
      operation: 'GetPatientAlerts',
      patientId,
    });
    return response.data;
  },
  updateAlertStatus: async (alertId: number, status: string) => {
    const response = await axios.post(`${API_GATEWAY_URL}/grpc/emergency`, {
      operation: 'UpdateAlertStatus',
      alertId,
      status,
    });
    return response.data;
  },
};

// API Gateway - Health Check
export const gatewayApi = {
  health: async () => {
    const response = await axios.get(`${API_GATEWAY_URL}/health`);
    return response.data;
  },
};
