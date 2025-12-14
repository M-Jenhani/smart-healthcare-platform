"""
Patient Management Service - REST API
Demonstrates: RESTful CRUD operations with resources
Academic Project - Service Oriented Computing
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from shared.database.models import Patient, SessionLocal, init_db
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'patient-service',
        'protocol': 'REST'
    })

# GET all patients (READ)
@app.route('/api/patients', methods=['GET'])
def get_patients():
    """Get all patients - Demonstrates REST GET operation"""
    try:
        db = SessionLocal()
        patients = db.query(Patient).all()
        
        patients_list = [{
            'id': p.id,
            'medical_id': p.medical_id,
            'first_name': p.first_name,
            'last_name': p.last_name,
            'date_of_birth': str(p.date_of_birth),
            'gender': p.gender,
            'blood_type': p.blood_type,
            'phone': p.phone,
            'email': p.email,
            'address': p.address
        } for p in patients]
        
        db.close()
        return jsonify({'success': True, 'data': patients_list})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# GET patient by ID (READ)
@app.route('/api/patients/<int:patient_id>', methods=['GET'])
def get_patient(patient_id):
    """Get patient by ID - Demonstrates REST GET with path parameter"""
    try:
        db = SessionLocal()
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        db.close()
        
        if not patient:
            return jsonify({'success': False, 'error': 'Patient not found'}), 404
        
        patient_data = {
            'id': patient.id,
            'medical_id': patient.medical_id,
            'first_name': patient.first_name,
            'last_name': patient.last_name,
            'date_of_birth': str(patient.date_of_birth),
            'gender': patient.gender,
            'blood_type': patient.blood_type,
            'phone': patient.phone,
            'email': patient.email,
            'address': patient.address
        }
        
        return jsonify({'success': True, 'data': patient_data})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# POST - Create new patient (CREATE)
@app.route('/api/patients', methods=['POST'])
def create_patient():
    """Create new patient - Demonstrates REST POST operation"""
    try:
        data = request.get_json()
        
        # Simple validation
        required = ['medical_id', 'first_name', 'last_name', 'date_of_birth']
        for field in required:
            if field not in data:
                return jsonify({'success': False, 'error': f'Missing field: {field}'}), 400
        
        db = SessionLocal()
        
        # Parse date
        dob = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()
        
        # Create patient
        new_patient = Patient(
            medical_id=data['medical_id'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            date_of_birth=dob,
            gender=data.get('gender'),
            blood_type=data.get('blood_type'),
            phone=data.get('phone'),
            email=data.get('email'),
            address=data.get('address')
        )
        
        db.add(new_patient)
        db.commit()
        db.refresh(new_patient)
        
        patient_data = {
            'id': new_patient.id,
            'medical_id': new_patient.medical_id,
            'first_name': new_patient.first_name,
            'last_name': new_patient.last_name
        }
        
        db.close()
        return jsonify({'success': True, 'message': 'Patient created', 'data': patient_data}), 201
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# PUT - Update patient (UPDATE)
@app.route('/api/patients/<int:patient_id>', methods=['PUT'])
def update_patient(patient_id):
    """Update patient - Demonstrates REST PUT operation"""
    try:
        data = request.get_json()
        db = SessionLocal()
        
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            db.close()
            return jsonify({'success': False, 'error': 'Patient not found'}), 404
        
        # Update fields if provided
        if 'first_name' in data:
            patient.first_name = data['first_name']
        if 'last_name' in data:
            patient.last_name = data['last_name']
        if 'date_of_birth' in data:
            patient.date_of_birth = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()
        if 'gender' in data:
            patient.gender = data['gender']
        if 'blood_type' in data:
            patient.blood_type = data['blood_type']
        if 'phone' in data:
            patient.phone = data['phone']
        if 'email' in data:
            patient.email = data['email']
        if 'address' in data:
            patient.address = data['address']
        
        db.commit()
        db.refresh(patient)
        
        patient_data = {
            'id': patient.id,
            'medical_id': patient.medical_id,
            'first_name': patient.first_name,
            'last_name': patient.last_name,
            'date_of_birth': str(patient.date_of_birth),
            'gender': patient.gender,
            'blood_type': patient.blood_type,
            'phone': patient.phone,
            'email': patient.email,
            'address': patient.address
        }
        
        db.close()
        return jsonify({'success': True, 'message': 'Patient updated', 'data': patient_data})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# DELETE - Delete patient (DELETE)
@app.route('/api/patients/<int:patient_id>', methods=['DELETE'])
def delete_patient(patient_id):
    """Delete patient - Demonstrates REST DELETE operation"""
    try:
        db = SessionLocal()
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        
        if not patient:
            db.close()
            return jsonify({'success': False, 'error': 'Patient not found'}), 404
        
        # Note: In production, you might want to keep patient data and just mark as inactive
        # For academic purposes, we'll allow deletion
        # SQLAlchemy will handle cascade delete if configured in models
        try:
            db.delete(patient)
            db.commit()
            db.close()
            return jsonify({'success': True, 'message': 'Patient deleted'})
        except Exception as delete_error:
            db.rollback()
            db.close()
            # If foreign key constraint error, return helpful message
            return jsonify({
                'success': False, 
                'error': 'Cannot delete patient with existing records (appointments, medical records, or alerts). Please delete related records first or contact administrator.'
            }), 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    # Run the service
    port = int(os.getenv('PORT', 8001))
    print(f"🏥 Patient Service (REST) running on port {port}")
    print("REST Endpoints: GET, POST, PUT, DELETE /api/patients")
    print("Full CRUD operations available")
    app.run(host='0.0.0.0', port=port, debug=True)
