"""
Service Orchestrator
Demonstrates: Workflow orchestration across multiple service protocols
Coordinates: REST + SOAP + GraphQL + gRPC services
Academic Project - Service Oriented Computing
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import grpc
import json
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

# Import gRPC for emergency service
emergency_service_path = os.path.join(os.path.dirname(__file__), '..', 'services', 'emergency-service')
sys.path.insert(0, emergency_service_path)

try:
    import emergency_pb2
    import emergency_pb2_grpc
    GRPC_AVAILABLE = True
except ImportError:
    GRPC_AVAILABLE = False
    print("⚠️  Warning: gRPC modules not found. Emergency service calls will be skipped.")

app = Flask(__name__)
CORS(app)

# Service endpoints
PATIENT_SERVICE = os.getenv('PATIENT_SERVICE_URL', 'http://localhost:8001')
MEDICAL_RECORDS_SERVICE = os.getenv('MEDICAL_RECORDS_SERVICE_URL', 'http://localhost:8002')
APPOINTMENT_SERVICE = os.getenv('APPOINTMENT_SERVICE_URL', 'http://localhost:8003')
EMERGENCY_SERVICE = os.getenv('EMERGENCY_SERVICE_URL', 'localhost:8004')

@app.route('/health')
def health():
    return jsonify({'status': 'healthy', 'service': 'orchestrator'})

@app.route('/orchestrator/patient-visit', methods=['POST'])
def orchestrate_patient_visit():
    """
    WORKFLOW DEMONSTRATION: Orchestrate a complete patient visit
    
    This workflow demonstrates service coordination across all 4 protocols:
    1. GET patient data (REST)
    2. GET medical history (SOAP) 
    3. BOOK appointment (GraphQL)
    4. If urgent, SEND alert (gRPC)
    
    This is the main academic requirement: demonstrating orchestration!
    """
    try:
        data = request.get_json()
        patient_id = data.get('patient_id')
        doctor_id = data.get('doctor_id')
        is_urgent = data.get('is_urgent', False)
        reason = data.get('reason', 'General checkup')
        appointment_date = data.get('appointment_date')
        appointment_time = data.get('appointment_time')
        
        workflow_result = {
            'success': True,
            'steps': []
        }
        
        # STEP 1: Get Patient Information (REST API)
        print(f"Step 1: Fetching patient {patient_id} from REST service...")
        rest_response = requests.get(f'{PATIENT_SERVICE}/api/patients/{patient_id}')
        
        if rest_response.status_code == 200:
            patient_data = rest_response.json()
            workflow_result['steps'].append({
                'step': 1,
                'service': 'Patient Service (REST)',
                'action': 'Get patient information',
                'success': True,
                'data': patient_data.get('data')
            })
        else:
            workflow_result['steps'].append({
                'step': 1,
                'service': 'Patient Service (REST)',
                'action': 'Get patient information',
                'success': False,
                'error': 'Patient not found'
            })
            workflow_result['success'] = False
            return jsonify(workflow_result), 404
        
        # STEP 2: Get Medical History (SOAP API)
        print(f"Step 2: Fetching medical records from SOAP service...")
        soap_envelope = f"""<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:tns="medical.records.service">
    <soap:Body>
        <tns:GetMedicalRecord>
            <tns:patient_id>{patient_id}</tns:patient_id>
        </tns:GetMedicalRecord>
    </soap:Body>
</soap:Envelope>"""
        
        soap_response = requests.post(
            MEDICAL_RECORDS_SERVICE,
            data=soap_envelope,
            headers={'Content-Type': 'text/xml; charset=utf-8'}
        )
        
        if soap_response.status_code == 200:
            # Parse SOAP response (simplified for academic purposes)
            workflow_result['steps'].append({
                'step': 2,
                'service': 'Medical Records Service (SOAP)',
                'action': 'Get medical history',
                'success': True,
                'message': 'Medical records retrieved via SOAP'
            })
        else:
            workflow_result['steps'].append({
                'step': 2,
                'service': 'Medical Records Service (SOAP)',
                'action': 'Get medical history',
                'success': False
            })
        
        # STEP 3: Book Appointment (GraphQL)
        print(f"Step 3: Booking appointment via GraphQL...")
        graphql_query = """
        mutation BookAppointment($input: BookAppointmentInput!) {
            bookAppointment(input: $input) {
                id
                patientId
                doctorId
                appointmentDate
                appointmentTime
                status
            }
        }
        """
        
        graphql_variables = {
            'input': {
                'patientId': patient_id,
                'doctorId': doctor_id,
                'appointmentDate': appointment_date,
                'appointmentTime': appointment_time,
                'reason': reason
            }
        }
        
        graphql_response = requests.post(
            f'{APPOINTMENT_SERVICE}/graphql',
            json={'query': graphql_query, 'variables': graphql_variables}
        )
        
        if graphql_response.status_code == 200:
            graphql_data = graphql_response.json()
            if 'data' in graphql_data and 'bookAppointment' in graphql_data['data']:
                workflow_result['steps'].append({
                    'step': 3,
                    'service': 'Appointment Service (GraphQL)',
                    'action': 'Book appointment',
                    'success': True,
                    'data': graphql_data['data']['bookAppointment']
                })
            else:
                workflow_result['steps'].append({
                    'step': 3,
                    'service': 'Appointment Service (GraphQL)',
                    'action': 'Book appointment',
                    'success': False,
                    'error': graphql_data.get('errors', 'Unknown error')
                })
        
        # STEP 4: If Urgent, Send Emergency Alert (gRPC)
        if is_urgent and GRPC_AVAILABLE:
            print(f"Step 4: Sending emergency alert via gRPC...")
            try:
                channel = grpc.insecure_channel(EMERGENCY_SERVICE)
                stub = emergency_pb2_grpc.EmergencyServiceStub(channel)
                
                alert_request = emergency_pb2.EmergencyAlertRequest(
                    patient_id=patient_id,
                    alert_type='Medical Emergency',
                    severity='High',
                    location='Hospital',
                    description=f'Urgent visit: {reason}'
                )
                
                alert_response = stub.SendEmergencyAlert(alert_request)
                
                workflow_result['steps'].append({
                    'step': 4,
                    'service': 'Emergency Service (gRPC)',
                    'action': 'Send emergency alert',
                    'success': alert_response.success,
                    'message': alert_response.message
                })
                
                channel.close()
            except Exception as e:
                workflow_result['steps'].append({
                    'step': 4,
                    'service': 'Emergency Service (gRPC)',
                    'action': 'Send emergency alert',
                    'success': False,
                    'error': str(e)
                })
        elif is_urgent and not GRPC_AVAILABLE:
            workflow_result['steps'].append({
                'step': 4,
                'service': 'Emergency Service (gRPC)',
                'action': 'Send emergency alert',
                'success': False,
                'error': 'gRPC modules not available'
            })
        
        workflow_result['message'] = 'Patient visit workflow completed'
        workflow_result['protocols_used'] = ['REST', 'SOAP', 'GraphQL'] + (['gRPC'] if is_urgent else [])
        
        return jsonify(workflow_result), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8005))
    print(f"🔄 Service Orchestrator running on port {port}")
    print("Orchestrates workflow across: REST + SOAP + GraphQL + gRPC")
    print("Endpoint: POST /orchestrator/patient-visit")
    
    app.run(host='0.0.0.0', port=port, debug=True)
