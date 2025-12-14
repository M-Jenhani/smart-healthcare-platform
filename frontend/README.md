# Smart Healthcare Platform - Frontend

Modern Next.js frontend for the Smart Healthcare Platform microservices architecture.

## 🎨 Features

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Heroicons** for UI icons
- **Axios** for API calls
- **GraphQL** client integration

## 🏗️ Architecture

The frontend connects to multiple backend microservices using different protocols:

- **REST API** (Port 8001) - Patient Management
- **SOAP** (Port 8002) - Medical Records
- **GraphQL** (Port 8003) - Appointments
- **gRPC** (Port 8004) - Emergency Alerts
- **API Gateway** (Port 8000) - Unified access point

## 📦 Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (optional):
```bash
# Create .env.local file
NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:8000
NEXT_PUBLIC_REST_API_URL=http://localhost:8001
NEXT_PUBLIC_GRAPHQL_API_URL=http://localhost:8003
```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## 📱 Pages & Features

### 1. Dashboard (`/`)
- System overview
- Service status monitoring
- Quick stats (patients, appointments, alerts)
- Navigation to all services

### 2. Patient Management (`/patients`)
**Protocol: REST API**
- View all patients
- Add new patient
- Edit patient information
- Delete patient
- Demonstrates CRUD operations

### 3. Appointments (`/appointments`)
**Protocol: GraphQL**
- View all appointments
- Book new appointment
- Cancel appointment
- View doctors and specializations
- Demonstrates GraphQL queries and mutations

### 4. Medical Records (`/medical-records`)
**Protocol: SOAP**
- Information page about SOAP service
- WSDL documentation
- Available operations explanation

### 5. Emergency Alerts (`/emergency`)
**Protocol: gRPC**
- Information page about gRPC service
- Protocol Buffer documentation
- Real-time alert statistics

## 🎨 Styling

The application uses **Tailwind CSS** with custom components:

### Custom Classes
- `.card` - Card container with shadow
- `.btn-primary` - Primary action button
- `.btn-secondary` - Secondary action button
- `.input-field` - Form input styling
- `.badge-*` - Status badges (success, warning, danger, info)

### Color Scheme
- **Primary**: Blue tones for main actions
- **Success**: Green for positive states
- **Warning**: Yellow for caution states
- **Danger**: Red for critical states

## 🔌 API Integration

### REST Example
```typescript
import { patientApi } from '@/lib/api';

// Get all patients
const patients = await patientApi.getAll();

// Create patient
await patientApi.create(patientData);
```

### GraphQL Example
```typescript
import { appointmentApi } from '@/lib/api';

// Query appointments
const appointments = await appointmentApi.getAll();

// Mutation: Book appointment
await appointmentApi.book({
  patientId: 1,
  doctorId: 2,
  appointmentDate: '2025-12-15',
  appointmentTime: '10:00',
  reason: 'Check-up'
});
```

## 🛠️ Project Structure

```
frontend/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Dashboard
│   ├── globals.css          # Global styles
│   ├── patients/            # Patient management
│   │   └── page.tsx
│   ├── appointments/        # Appointments
│   │   └── page.tsx
│   ├── medical-records/     # SOAP service page
│   │   └── page.tsx
│   └── emergency/           # gRPC service page
│       └── page.tsx
├── lib/                     # Utilities
│   └── api.ts              # API client functions
├── public/                  # Static assets
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
├── tailwind.config.js      # Tailwind config
├── next.config.js          # Next.js config
└── postcss.config.js       # PostCSS config
```

## 🔧 Configuration

### TypeScript
The project uses strict TypeScript configuration for better type safety.

### Environment Variables
- `NEXT_PUBLIC_API_GATEWAY_URL` - API Gateway endpoint
- `NEXT_PUBLIC_REST_API_URL` - REST API endpoint
- `NEXT_PUBLIC_GRAPHQL_API_URL` - GraphQL endpoint

## 📝 Development Notes

### State Management
- Uses React hooks (`useState`, `useEffect`)
- No external state management library (keeps it simple for academic project)

### API Calls
- All API functions centralized in `lib/api.ts`
- Uses axios for HTTP requests
- Proper error handling

### Styling
- Mobile-responsive design
- Tailwind CSS utility classes
- Custom components for consistency

## 🎓 Academic Project

This frontend demonstrates:
- ✅ Modern React/Next.js development
- ✅ TypeScript best practices
- ✅ Integration with multiple protocols (REST, GraphQL)
- ✅ Responsive UI design
- ✅ Component-based architecture
- ✅ API client implementation

## 🚦 Prerequisites

Make sure backend services are running:

```bash
# Patient Service (REST) - Port 8001
cd backend/services/patient-service
python app.py

# Appointment Service (GraphQL) - Port 8003
cd backend/services/appointment-service
python app.py

# Emergency Service (gRPC) - Port 8004
cd backend/services/emergency-service
python app.py

# API Gateway - Port 8000
cd backend/api-gateway
python app.py
```

## 📚 Technologies Used

- **Next.js 14** - React framework
- **React 18** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS 3** - Styling
- **Axios** - HTTP client
- **GraphQL Request** - GraphQL client
- **Heroicons** - Icon library

## 🎯 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📄 License

Academic project - Smart Healthcare Platform
Service-Oriented Architecture Course
