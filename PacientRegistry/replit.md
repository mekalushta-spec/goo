# Patient Registry System

## Overview

This is a healthcare patient registry application designed for managing medical records with ICD-10 diagnosis codes. The system provides comprehensive patient tracking capabilities including admission/discharge management, demographic data, insurance information, and statistical reporting. The application is built as a full-stack web application with a focus on data clarity, efficient workflows, and professional healthcare aesthetics following Material Design 3 principles.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component Library**: Shadcn/ui (Radix UI primitives) with Tailwind CSS
- Material Design 3 inspired design system
- Customized theme with HSL-based color system supporting light/dark modes
- Comprehensive component library including forms, dialogs, tables, charts, and navigation elements

**State Management**: 
- TanStack Query (React Query) for server state management and data fetching
- React Hook Form with Zod validation for form state and validation
- Local React state for UI interactions

**Routing**: Wouter for client-side routing (lightweight alternative to React Router)

**Key Frontend Pages**:
- Home page: Patient list with filtering, search, bulk operations, and CRUD functionality
- Statistics page: Analytics dashboard with charts for ICD-10 codes, age groups, gender distribution, and treatment outcomes
- Not Found page: 404 error handling

**Data Visualization**: Recharts library for statistical charts (bar charts, pie charts)

### Backend Architecture

**Framework**: Express.js (Node.js) with TypeScript in ESM module format

**API Design**: RESTful API with the following endpoints:
- `GET /api/patients` - Retrieve all patients
- `GET /api/patients/:id` - Retrieve single patient
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update existing patient
- `DELETE /api/patients/:id` - Delete patient

**Data Storage Strategy**: 
- Currently using in-memory storage (`MemStorage` class) for development
- Architecture designed to support database migration (interface-based design with `IStorage` abstraction)
- Schema defined using Drizzle ORM for future PostgreSQL integration

**Validation**: Zod schemas shared between frontend and backend for type-safe validation

**Development Server**: Custom Vite middleware integration for HMR (Hot Module Replacement) in development mode

### Data Storage Solutions

**Current Implementation**: In-memory storage using Map data structure

**Planned Database**: PostgreSQL via Neon serverless
- Drizzle ORM configured for PostgreSQL dialect
- Migration system ready (Drizzle Kit)
- Connection via `@neondatabase/serverless` driver

**Database Schema** (defined in `shared/schema.ts`):
- **patients** table with fields:
  - id (UUID primary key, auto-generated)
  - protocolNumber (unique text field)
  - icd10Code (text - diagnosis code)
  - birthYear (integer - for age calculation)
  - admissionDate (text/date)
  - dischargeDate (optional text/date)
  - gender (enum: male/female)
  - insuranceCode (text)
  - status (enum: in_treatment, discharged, deceased, transferred)

**Data Validation**: Shared Zod schemas ensure consistency between client and server validation, with localized Albanian error messages

### Authentication and Authorization

**Current Status**: No authentication system implemented

**Architecture**: The application currently has no user authentication or authorization mechanisms. All API endpoints are publicly accessible.

### Design System

**Typography**: Multiple font families via Google Fonts CDN:
- Roboto for general UI
- DM Sans, Geist Mono, Fira Code, Architects Daughter (as specified in design guidelines)

**Spacing**: Tailwind's standard spacing scale (2, 4, 6, 8, 12, 16 units)

**Color System**: HSL-based theming with CSS custom properties for:
- Light/dark mode support
- Semantic color tokens (primary, secondary, destructive, muted, accent)
- Elevation effects using layered transparency

**Component Variants**: Class Variance Authority (CVA) for type-safe component variants

**Layout Principles**:
- Responsive design with mobile-first approach
- Maximum container width of 7xl (80rem)
- Grid-based layouts for statistics and forms
- Fixed sidebar width (320px) on desktop, drawer on mobile

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Comprehensive collection of unstyled, accessible UI primitives (accordion, dialog, dropdown, select, tabs, tooltip, etc.)
- **Recharts**: Charting library for data visualization
- **Lucide React**: Icon library
- **CMDK**: Command palette component
- **Embla Carousel**: Carousel/slider component
- **Vaul**: Drawer component library

### Backend Services
- **Neon Database**: Serverless PostgreSQL database (configured but not yet connected)
  - Connection via `@neondatabase/serverless` package
  - Requires `DATABASE_URL` environment variable

### Development Tools
- **Vite**: Build tool and development server
- **Drizzle ORM**: Type-safe ORM for PostgreSQL with migration support
- **Drizzle Kit**: Migration management tool
- **esbuild**: JavaScript bundler for production server build
- **tsx**: TypeScript execution for development

### Form and Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation (shared between client and server)
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### Utilities
- **date-fns**: Date manipulation and formatting
- **clsx** + **tailwind-merge**: Utility for conditional CSS class merging
- **nanoid**: Unique ID generation
- **XLSX**: Excel file import/export functionality

### Session Management
- **connect-pg-simple**: PostgreSQL session store for Express (configured but sessions not implemented)

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling
- **@replit/vite-plugin-dev-banner**: Development environment banner

### Language and Localization
- Application interface is in Albanian (sq-AL)
- No internationalization framework - hardcoded Albanian strings
- Date formatting uses Albanian locale