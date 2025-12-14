"""
Emergency Alert Service - gRPC Server
Demonstrates: gRPC for high-performance, real-time communication
Academic Project - Service Oriented Computing
"""
import grpc
from concurrent import futures
import sys
import os
from datetime import datetime

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from shared.database.models import EmergencyAlert, Patient, SessionLocal, init_db

# Import generated protobuf code
import emergency_pb2
import emergency_pb2_grpc

class EmergencyServiceServicer(emergency_pb2_grpc.EmergencyServiceServicer):
    """gRPC Service Implementation - Demonstrates gRPC methods"""
    
    def SendEmergencyAlert(self, request, context):
        """Send emergency alert - Unary RPC (single request, single response)"""
        try:
            db = SessionLocal()
            
            # Verify patient
            patient = db.query(Patient).filter(Patient.id == request.patient_id).first()
            if not patient:
                db.close()
                return emergency_pb2.EmergencyAlertResponse(
                    success=False,
                    message="Patient not found"
                )
            
            # Create alert
            new_alert = EmergencyAlert(
                patient_id=request.patient_id,
                alert_type=request.alert_type,
                severity=request.severity,
                location=request.location,
                description=request.description,
                status='Active'
            )
            
            db.add(new_alert)
            db.commit()
            db.refresh(new_alert)
            
            # Create protobuf response
            alert_pb = emergency_pb2.EmergencyAlert(
                id=new_alert.id,
                patient_id=new_alert.patient_id,
                patient_name=f"{patient.first_name} {patient.last_name}",
                alert_type=new_alert.alert_type,
                severity=new_alert.severity,
                location=new_alert.location or "",
                description=new_alert.description or "",
                status=new_alert.status,
                created_at=new_alert.created_at.isoformat()
            )
            
            db.close()
            
            return emergency_pb2.EmergencyAlertResponse(
                success=True,
                message="Emergency alert created",
                alert=alert_pb
            )
            
        except Exception as e:
            return emergency_pb2.EmergencyAlertResponse(
                success=False,
                message=f"Error: {str(e)}"
            )
    
    def GetPatientAlerts(self, request, context):
        """Get patient alerts - Demonstrates gRPC with database query"""
        try:
            db = SessionLocal()
            
            alerts = db.query(EmergencyAlert).filter(
                EmergencyAlert.patient_id == request.patient_id
            ).all()
            
            alert_list = []
            for alert in alerts:
                patient = db.query(Patient).filter(Patient.id == alert.patient_id).first()
                
                alert_pb = emergency_pb2.EmergencyAlert(
                    id=alert.id,
                    patient_id=alert.patient_id,
                    patient_name=f"{patient.first_name} {patient.last_name}" if patient else "",
                    alert_type=alert.alert_type,
                    severity=alert.severity,
                    location=alert.location or "",
                    description=alert.description or "",
                    status=alert.status,
                    created_at=alert.created_at.isoformat()
                )
                alert_list.append(alert_pb)
            
            db.close()
            
            return emergency_pb2.PatientAlertsResponse(
                success=True,
                alerts=alert_list,
                total=len(alert_list)
            )
            
        except Exception as e:
            return emergency_pb2.PatientAlertsResponse(
                success=False,
                alerts=[],
                total=0
            )
    
    def UpdateAlertStatus(self, request, context):
        """Update alert status - Demonstrates gRPC update operation"""
        try:
            db = SessionLocal()
            
            alert = db.query(EmergencyAlert).filter(EmergencyAlert.id == request.alert_id).first()
            if not alert:
                db.close()
                return emergency_pb2.StatusUpdateResponse(
                    success=False,
                    message="Alert not found"
                )
            
            alert.status = request.new_status
            if request.new_status == 'Resolved':
                alert.resolved_at = datetime.utcnow()
            
            db.commit()
            db.close()
            
            return emergency_pb2.StatusUpdateResponse(
                success=True,
                message=f"Alert status updated to {request.new_status}"
            )
            
        except Exception as e:
            return emergency_pb2.StatusUpdateResponse(
                success=False,
                message=f"Error: {str(e)}"
            )

def serve():
    """Start gRPC server"""
    # Create gRPC server
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    
    # Add servicer to server
    emergency_pb2_grpc.add_EmergencyServiceServicer_to_server(
        EmergencyServiceServicer(), server
    )
    
    # Bind to port
    port = os.getenv('PORT', '8004')
    server.add_insecure_port(f'[::]:{port}')
    
    # Initialize database
    init_db()
    
    # Start server
    server.start()
    
    print(f"🚨 Emergency Service (gRPC) running on port {port}")
    print("gRPC Methods: SendEmergencyAlert, GetPatientAlerts, UpdateAlertStatus")
    print("Protocol Buffers used for serialization")
    
    server.wait_for_termination()

if __name__ == '__main__':
    serve()
