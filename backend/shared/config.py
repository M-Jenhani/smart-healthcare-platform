"""Shared configuration across all services"""
import os

class Config:
    """Base configuration"""
    # Database
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://healthcare_user:healthcare_pass@localhost:5432/smart_healthcare_db')
    
    # Services URLs
    PATIENT_SERVICE_URL = os.getenv('PATIENT_SERVICE_URL', 'http://localhost:8001')
    MEDICAL_RECORDS_SERVICE_URL = os.getenv('MEDICAL_RECORDS_SERVICE_URL', 'http://localhost:8002')
    APPOINTMENT_SERVICE_URL = os.getenv('APPOINTMENT_SERVICE_URL', 'http://localhost:8003')
    EMERGENCY_SERVICE_URL = os.getenv('EMERGENCY_SERVICE_URL', 'localhost:8004')
    ORCHESTRATOR_URL = os.getenv('ORCHESTRATOR_URL', 'http://localhost:8005')
    
    # API Gateway
    API_GATEWAY_PORT = int(os.getenv('API_GATEWAY_PORT', 8000))
    
    # Security
    SECRET_KEY = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production')
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000').split(',')
    
    # Logging
    LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False

config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}

def get_config():
    """Get configuration based on environment"""
    env = os.getenv('FLASK_ENV', 'development')
    return config.get(env, config['default'])
