"""
API Gateway
Demonstrates: Centralized entry point for all microservices
Provides: Single access point for REST, SOAP, GraphQL, gRPC services
Academic Project - Service Oriented Computing
"""
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import requests
import grpc
import os
import sys

# Import gRPC for emergency service
emergency_service_path = os.path.join(os.path.dirname(__file__), '..', 'services', 'emergency-service')
sys.path.insert(0, emergency_service_path)

try:
    import emergency_pb2
    import emergency_pb2_grpc
    GRPC_AVAILABLE = True
except ImportError:
    GRPC_AVAILABLE = False
    print("⚠️  Warning: gRPC modules not found. Emergency service calls will be limited.")

app = Flask(__name__)
CORS(app)

# Service endpoints configuration
SERVICES = {
    'patient': os.getenv('PATIENT_SERVICE_URL', 'http://localhost:8001'),
    'medical_records': os.getenv('MEDICAL_RECORDS_SERVICE_URL', 'http://localhost:8002'),
    'appointment': os.getenv('APPOINTMENT_SERVICE_URL', 'http://localhost:8003'),
    'emergency': os.getenv('EMERGENCY_SERVICE_URL', 'localhost:8004'),
    'orchestrator': os.getenv('ORCHESTRATOR_URL', 'http://localhost:8005')
}

@app.route('/health')
def health():
    """Health check"""
    return jsonify({
        'status': 'healthy',
        'service': 'api-gateway',
        'services': list(SERVICES.keys())
    })

# === Patient Service Routes (REST) ===
@app.route('/api/patients', methods=['GET', 'POST'])
@app.route('/api/patients/<int:patient_id>', methods=['GET', 'PUT', 'DELETE'])
def proxy_patient_service(patient_id=None):
    """Forward requests to Patient Service (REST)"""
    if patient_id:
        url = f"{SERVICES['patient']}/api/patients/{patient_id}"
    else:
        url = f"{SERVICES['patient']}/api/patients"
    
    try:
        if request.method == 'GET':
            resp = requests.get(url)
        elif request.method == 'POST':
            resp = requests.post(url, json=request.get_json())
        elif request.method == 'PUT':
            resp = requests.put(url, json=request.get_json())
        elif request.method == 'DELETE':
            resp = requests.delete(url)
        
        return Response(resp.content, status=resp.status_code, content_type='application/json')
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# === Medical Records Service Routes (SOAP) ===
@app.route('/api/medical-records/<int:patient_id>', methods=['GET'])
def get_medical_records_soap(patient_id):
    """Forward SOAP request to Medical Records Service"""
    soap_envelope = f"""<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:tns="medical.records.service">
    <soap:Body>
        <tns:GetMedicalRecord>
            <tns:patient_id>{patient_id}</tns:patient_id>
        </tns:GetMedicalRecord>
    </soap:Body>
</soap:Envelope>"""
    
    try:
        resp = requests.post(
            SERVICES['medical_records'],
            data=soap_envelope,
            headers={'Content-Type': 'text/xml; charset=utf-8'}
        )
        return Response(resp.content, status=resp.status_code, content_type='text/xml')
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/medical-records/diagnosis', methods=['POST'])
def add_diagnosis_soap():
    """Add diagnosis via SOAP"""
    data = request.get_json()
    
    soap_envelope = f"""<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:tns="medical.records.service">
    <soap:Body>
        <tns:AddDiagnosis>
            <tns:patient_id>{data['patient_id']}</tns:patient_id>
            <tns:doctor_id>{data['doctor_id']}</tns:doctor_id>
            <tns:diagnosis>{data['diagnosis']}</tns:diagnosis>
            <tns:treatment>{data['treatment']}</tns:treatment>
        </tns:AddDiagnosis>
    </soap:Body>
</soap:Envelope>"""
    
    try:
        resp = requests.post(
            SERVICES['medical_records'],
            data=soap_envelope,
            headers={'Content-Type': 'text/xml; charset=utf-8'}
        )
        return Response(resp.content, status=resp.status_code, content_type='text/xml')
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# === Appointment Service Routes (GraphQL) ===
@app.route('/api/graphql', methods=['POST'])
def proxy_graphql():
    """Forward GraphQL requests to Appointment Service"""
    try:
        resp = requests.post(
            f"{SERVICES['appointment']}/graphql",
            json=request.get_json(),
            headers={'Content-Type': 'application/json'}
        )
        return Response(resp.content, status=resp.status_code, content_type='application/json')
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# === Emergency Service Routes (gRPC via Gateway) ===
@app.route('/api/emergency/alert', methods=['POST'])
def send_emergency_alert():
    """Translate REST request to gRPC call for Emergency Service"""
    data = request.get_json()
    
    try:
        channel = grpc.insecure_channel(SERVICES['emergency'])
        stub = emergency_pb2_grpc.EmergencyServiceStub(channel)
        
        alert_request = emergency_pb2.EmergencyAlertRequest(
            patient_id=data['patient_id'],
            alert_type=data.get('alert_type', 'Emergency'),
            severity=data.get('severity', 'Medium'),
            location=data.get('location', ''),
            description=data.get('description', '')
        )
        
        response = stub.SendEmergencyAlert(alert_request)
        channel.close()
        
        return jsonify({
            'success': response.success,
            'message': response.message
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/emergency/alerts/<int:patient_id>', methods=['GET'])
def get_patient_alerts(patient_id):
    """Get patient alerts via gRPC"""
    try:
        channel = grpc.insecure_channel(SERVICES['emergency'])
        stub = emergency_pb2_grpc.EmergencyServiceStub(channel)
        
        request_msg = emergency_pb2.PatientAlertsRequest(patient_id=patient_id)
        response = stub.GetPatientAlerts(request_msg)
        
        alerts = [{
            'id': alert.id,
            'patient_id': alert.patient_id,
            'alert_type': alert.alert_type,
            'severity': alert.severity,
            'status': alert.status
        } for alert in response.alerts]
        
        channel.close()
        
        return jsonify({'success': True, 'alerts': alerts, 'total': response.total})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# === Orchestrator Route ===
@app.route('/api/orchestrator/patient-visit', methods=['POST'])
def orchestrate_patient_visit():
    """Forward orchestration request"""
    try:
        resp = requests.post(
            f"{SERVICES['orchestrator']}/orchestrator/patient-visit",
            json=request.get_json()
        )
        return Response(resp.content, status=resp.status_code, content_type='application/json')
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8000))
    print(f"🌐 API Gateway running on port {port}")
    print("Provides unified access to:")
    print("  - Patient Service (REST) via /api/patients")
    print("  - Medical Records (SOAP) via /api/medical-records")
    print("  - Appointments (GraphQL) via /api/graphql")
    print("  - Emergency (gRPC) via /api/emergency")
    print("  - Orchestrator via /api/orchestrator")
    
    app.run(host='0.0.0.0', port=port, debug=True)
