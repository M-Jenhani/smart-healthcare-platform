"""
Medical Records Service - SOAP API
Demonstrates: SOAP Web Service with XML-based messaging
Academic Project - Service Oriented Computing
"""
from spyne import Application, rpc, ServiceBase, Unicode, Integer
from spyne.protocol.soap import Soap11
from spyne.server.wsgi import WsgiApplication
from datetime import datetime
import sys
import os
import json

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from shared.database.models import MedicalRecord, Patient, Doctor, SessionLocal, init_db

class MedicalRecordsService(ServiceBase):
    """SOAP service for medical records - Demonstrates SOAP protocol"""
    
    @rpc(Integer, _returns=Unicode)
    def GetMedicalRecord(ctx, patient_id):
        """
        Get medical records for a patient - SOAP Operation
        Returns JSON string (SOAP can return complex types)
        """
        try:
            db = SessionLocal()
            patient = db.query(Patient).filter(Patient.id == patient_id).first()
            
            if not patient:
                db.close()
                return json.dumps({'success': False, 'error': 'Patient not found'})
            
            # Get medical records
            records = db.query(MedicalRecord).filter(
                MedicalRecord.patient_id == patient_id
            ).all()
            
            records_list = [{
                'id': r.id,
                'visit_date': str(r.visit_date),
                'diagnosis': r.diagnosis,
                'treatment': r.treatment
            } for r in records]
            
            db.close()
            
            return json.dumps({
                'success': True,
                'patient_name': f"{patient.first_name} {patient.last_name}",
                'records': records_list
            })
            
        except Exception as e:
            return json.dumps({'success': False, 'error': str(e)})
    
    @rpc(Integer, Integer, Unicode, Unicode, _returns=Unicode)
    def AddDiagnosis(ctx, patient_id, doctor_id, diagnosis, treatment):
        """
        Add new diagnosis - SOAP Operation demonstrating data creation
        """
        try:
            db = SessionLocal()
            
            # Create medical record
            new_record = MedicalRecord(
                patient_id=patient_id,
                doctor_id=doctor_id,
                visit_date=datetime.utcnow(),
                diagnosis=diagnosis,
                treatment=treatment
            )
            
            db.add(new_record)
            db.commit()
            db.refresh(new_record)
            db.close()
            
            return json.dumps({
                'success': True,
                'message': 'Diagnosis added',
                'record_id': new_record.id
            })
            
        except Exception as e:
            return json.dumps({'success': False, 'error': str(e)})

# Create SOAP application - Demonstrates SOAP configuration
application = Application(
    [MedicalRecordsService],
    tns='medical.records.service',  # Target namespace
    in_protocol=Soap11(validator='lxml'),  # SOAP 1.1 protocol
    out_protocol=Soap11()
)

# Create WSGI application
wsgi_app = WsgiApplication(application)

if __name__ == '__main__':
    import logging
    from wsgiref.simple_server import make_server
    
    # Initialize database
    init_db()
    
    # Setup logging
    logging.basicConfig(level=logging.INFO)
    
    # Create server
    port = int(os.getenv('PORT', 8002))
    server = make_server('0.0.0.0', port, wsgi_app)
    
    print(f"🏥 Medical Records Service (SOAP) running on port {port}")
    print(f"WSDL available at: http://localhost:{port}/?wsdl")
    print("SOAP Operations: GetMedicalRecord, AddDiagnosis")
    
    server.serve_forever()
