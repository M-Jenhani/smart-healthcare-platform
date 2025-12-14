"""
Appointment Booking Service - GraphQL API
Demonstrates: GraphQL queries and mutations
Academic Project - Service Oriented Computing
"""
import strawberry
from strawberry.flask.views import GraphQLView
from flask import Flask
from flask_cors import CORS
from typing import List, Optional
from datetime import datetime
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from shared.database.models import Appointment, Patient, Doctor, SessionLocal, init_db

# GraphQL Types - Demonstrates type system
@strawberry.type
class AppointmentType:
    id: int
    patient_id: int
    doctor_id: int
    appointment_date: str
    appointment_time: str
    reason: Optional[str]
    status: str

@strawberry.type
class DoctorType:
    id: int
    first_name: str
    last_name: str
    specialization: str

# Input Types - For mutations
@strawberry.input
class BookAppointmentInput:
    patient_id: int
    doctor_id: int
    appointment_date: str
    appointment_time: str
    reason: str

# Queries - Demonstrates GraphQL queries (READ operations)
@strawberry.type
class Query:
    @strawberry.field
    def appointments(self, patient_id: Optional[int] = None) -> List[AppointmentType]:
        """Get appointments - Demonstrates GraphQL query with optional parameter"""
        db = SessionLocal()
        query = db.query(Appointment)
        
        if patient_id:
            query = query.filter(Appointment.patient_id == patient_id)
        
        appointments = query.all()
        
        result = [AppointmentType(
            id=a.id,
            patient_id=a.patient_id,
            doctor_id=a.doctor_id,
            appointment_date=str(a.appointment_date),
            appointment_time=str(a.appointment_time),
            reason=a.reason,
            status=a.status
        ) for a in appointments]
        
        db.close()
        return result
    
    @strawberry.field
    def doctors(self) -> List[DoctorType]:
        """Get all doctors - Demonstrates simple GraphQL query"""
        db = SessionLocal()
        doctors = db.query(Doctor).all()
        
        result = [DoctorType(
            id=d.id,
            first_name=d.first_name,
            last_name=d.last_name,
            specialization=d.specialization
        ) for d in doctors]
        
        db.close()
        return result

# Mutations - Demonstrates GraphQL mutations (WRITE operations)
@strawberry.type
class Mutation:
    @strawberry.mutation
    def book_appointment(self, input: BookAppointmentInput) -> AppointmentType:
        """Book appointment - Demonstrates GraphQL mutation (CREATE)"""
        db = SessionLocal()
        
        # Parse date and time
        appt_date = datetime.strptime(input.appointment_date, '%Y-%m-%d').date()
        appt_time = datetime.strptime(input.appointment_time, '%H:%M').time()
        
        new_appointment = Appointment(
            patient_id=input.patient_id,
            doctor_id=input.doctor_id,
            appointment_date=appt_date,
            appointment_time=appt_time,
            reason=input.reason,
            status='Scheduled',
            duration_minutes=30
        )
        
        db.add(new_appointment)
        db.commit()
        db.refresh(new_appointment)
        
        result = AppointmentType(
            id=new_appointment.id,
            patient_id=new_appointment.patient_id,
            doctor_id=new_appointment.doctor_id,
            appointment_date=str(new_appointment.appointment_date),
            appointment_time=str(new_appointment.appointment_time),
            reason=new_appointment.reason,
            status=new_appointment.status
        )
        
        db.close()
        return result
    
# Create GraphQL schema - Combines queries and mutations
schema = strawberry.Schema(query=Query, mutation=Mutation)

# Flask app
app = Flask(__name__)
CORS(app)

# Add GraphQL endpoint
app.add_url_rule(
    '/graphql',
    view_func=GraphQLView.as_view('graphql_view', schema=schema)
)

@app.route('/health')
def health():
    """Health check"""
    return {'status': 'healthy', 'service': 'appointment-service', 'protocol': 'GraphQL'}

if __name__ == '__main__':
    init_db()
    
    port = int(os.getenv('PORT', 8003))
    print(f"🏥 Appointment Service (GraphQL) running on port {port}")
    print(f"GraphQL endpoint: http://localhost:{port}/graphql")
    print("Queries: appointments, doctors")
    print("Mutations: bookAppointment")
    
    app.run(host='0.0.0.0', port=port, debug=True)
