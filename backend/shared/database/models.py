from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text, ForeignKey, Boolean, Date, Time
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

Base = declarative_base()

# Database connection
DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://healthcare_user:healthcare_pass@localhost:5432/smart_healthcare_db')
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class Patient(Base):
    """Patient model"""
    __tablename__ = 'patients'
    
    id = Column(Integer, primary_key=True, index=True)
    medical_id = Column(String(50), unique=True, index=True, nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    gender = Column(String(10))
    blood_type = Column(String(5))
    phone = Column(String(20))
    email = Column(String(100))
    address = Column(Text)
    emergency_contact_name = Column(String(100))
    emergency_contact_phone = Column(String(20))
    insurance_provider = Column(String(100))
    insurance_number = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships with cascade delete
    medical_records = relationship("MedicalRecord", back_populates="patient", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="patient", cascade="all, delete-orphan")
    emergency_alerts = relationship("EmergencyAlert", back_populates="patient", cascade="all, delete-orphan")

class Doctor(Base):
    """Doctor model"""
    __tablename__ = 'doctors'
    
    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(String(50), unique=True, index=True, nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    specialization = Column(String(100), nullable=False)
    phone = Column(String(20))
    email = Column(String(100))
    office_location = Column(String(200))
    consultation_fee = Column(Integer)
    availability = Column(String(500))  # JSON string of available slots
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    appointments = relationship("Appointment", back_populates="doctor")
    medical_records = relationship("MedicalRecord", back_populates="doctor")

class MedicalRecord(Base):
    """Medical record model"""
    __tablename__ = 'medical_records'
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'), nullable=False)
    doctor_id = Column(Integer, ForeignKey('doctors.id'), nullable=False)
    visit_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    diagnosis = Column(Text, nullable=False)
    symptoms = Column(Text)
    treatment = Column(Text)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    patient = relationship("Patient", back_populates="medical_records")
    doctor = relationship("Doctor", back_populates="medical_records")
    prescriptions = relationship("Prescription", back_populates="medical_record")
    lab_results = relationship("LabResult", back_populates="medical_record")

class Prescription(Base):
    """Prescription model"""
    __tablename__ = 'prescriptions'
    
    id = Column(Integer, primary_key=True, index=True)
    medical_record_id = Column(Integer, ForeignKey('medical_records.id'), nullable=False)
    medication_name = Column(String(200), nullable=False)
    dosage = Column(String(100), nullable=False)
    frequency = Column(String(100), nullable=False)
    duration = Column(String(100), nullable=False)
    instructions = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    medical_record = relationship("MedicalRecord", back_populates="prescriptions")

class LabResult(Base):
    """Lab result model"""
    __tablename__ = 'lab_results'
    
    id = Column(Integer, primary_key=True, index=True)
    medical_record_id = Column(Integer, ForeignKey('medical_records.id'), nullable=False)
    test_name = Column(String(200), nullable=False)
    test_date = Column(DateTime, nullable=False)
    result_value = Column(String(200))
    unit = Column(String(50))
    reference_range = Column(String(100))
    status = Column(String(50))  # Normal, Abnormal, Critical
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    medical_record = relationship("MedicalRecord", back_populates="lab_results")

class Appointment(Base):
    """Appointment model"""
    __tablename__ = 'appointments'
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'), nullable=False)
    doctor_id = Column(Integer, ForeignKey('doctors.id'), nullable=False)
    appointment_date = Column(Date, nullable=False)
    appointment_time = Column(Time, nullable=False)
    duration_minutes = Column(Integer, default=30)
    reason = Column(Text)
    status = Column(String(50), default='scheduled')  # scheduled, confirmed, completed, cancelled
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    patient = relationship("Patient", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")

class EmergencyAlert(Base):
    """Emergency alert model"""
    __tablename__ = 'emergency_alerts'
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey('patients.id'), nullable=False)
    alert_type = Column(String(100), nullable=False)  # cardiac, accident, critical_condition
    severity = Column(String(20), nullable=False)  # low, medium, high, critical
    location = Column(String(500))
    description = Column(Text)
    status = Column(String(50), default='active')  # active, responded, resolved
    ambulance_requested = Column(Boolean, default=False)
    ambulance_eta = Column(Integer)  # minutes
    responder_name = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime)
    
    # Relationships
    patient = relationship("Patient", back_populates="emergency_alerts")

def init_db():
    """Initialize database and create all tables"""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

def seed_data():
    """Seed initial data for testing"""
    db = SessionLocal()
    
    try:
        # Check if data already exists
        if db.query(Doctor).count() > 0:
            print("Database already seeded!")
            return
        
        # Create sample doctors
        doctors = [
            Doctor(
                doctor_id="DOC001",
                first_name="Sarah",
                last_name="Johnson",
                specialization="Cardiology",
                phone="+1234567890",
                email="sarah.johnson@hospital.com",
                office_location="Building A, Room 201",
                consultation_fee=150,
                availability='{"monday": ["09:00-12:00", "14:00-17:00"], "wednesday": ["09:00-12:00", "14:00-17:00"], "friday": ["09:00-12:00"]}'
            ),
            Doctor(
                doctor_id="DOC002",
                first_name="Michael",
                last_name="Chen",
                specialization="General Medicine",
                phone="+1234567891",
                email="michael.chen@hospital.com",
                office_location="Building B, Room 105",
                consultation_fee=100,
                availability='{"tuesday": ["09:00-17:00"], "thursday": ["09:00-17:00"]}'
            ),
            Doctor(
                doctor_id="DOC003",
                first_name="Emily",
                last_name="Rodriguez",
                specialization="Pediatrics",
                phone="+1234567892",
                email="emily.rodriguez@hospital.com",
                office_location="Building C, Room 301",
                consultation_fee=120,
                availability='{"monday": ["10:00-16:00"], "wednesday": ["10:00-16:00"], "friday": ["10:00-16:00"]}'
            )
        ]
        
        db.add_all(doctors)
        db.commit()
        
        # Create sample patients
        from datetime import date
        patients = [
            Patient(
                medical_id="PAT001",
                first_name="John",
                last_name="Doe",
                date_of_birth=date(1985, 5, 15),
                gender="Male",
                blood_type="O+",
                phone="+1987654321",
                email="john.doe@email.com",
                address="123 Main St, City, State 12345",
                emergency_contact_name="Jane Doe",
                emergency_contact_phone="+1987654322",
                insurance_provider="HealthCare Plus",
                insurance_number="HCP123456"
            ),
            Patient(
                medical_id="PAT002",
                first_name="Alice",
                last_name="Smith",
                date_of_birth=date(1990, 8, 22),
                gender="Female",
                blood_type="A+",
                phone="+1987654323",
                email="alice.smith@email.com",
                address="456 Oak Ave, City, State 12345",
                emergency_contact_name="Bob Smith",
                emergency_contact_phone="+1987654324",
                insurance_provider="MediCare Pro",
                insurance_number="MCP789012"
            )
        ]
        
        db.add_all(patients)
        db.commit()
        
        print("Database seeded successfully!")
        print(f"Created {len(doctors)} doctors and {len(patients)} patients")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
    seed_data()
