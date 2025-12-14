FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    libxml2-dev \
    libxslt-dev \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy shared modules first
COPY shared /app/shared

# Copy service requirements
COPY services/medical-records-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy service code
COPY services/medical-records-service /app

# Expose port
EXPOSE 8002

# Run the service
CMD ["python", "app.py"]
