FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy shared modules first
COPY shared /app/shared

# Copy gateway requirements
COPY api-gateway/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy proto files and generate Python code
COPY services/emergency-service/emergency.proto .
RUN python -m grpc_tools.protoc -I. --python_out=. --grpc_python_out=. emergency.proto

# Copy gateway code
COPY api-gateway /app

# Expose port
EXPOSE 8000

# Run the service
CMD ["python", "app.py"]
