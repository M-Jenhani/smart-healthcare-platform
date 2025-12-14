FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy shared modules first
COPY shared /app/shared

# Copy service requirements
COPY services/emergency-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy proto file and generate Python code
COPY services/emergency-service/emergency.proto .
RUN python -m grpc_tools.protoc -I. --python_out=. --grpc_python_out=. emergency.proto

# Copy service code (only app.py, using generated proto files)
COPY services/emergency-service/app.py /app/

# Expose port
EXPOSE 8004

# Run the service
CMD ["python", "app.py"]
