# Design Guidelines: Patient Registry System

## Design Approach
**Selected System**: Material Design 3
**Rationale**: This is a data-intensive medical records management system requiring clarity, efficiency, and robust component patterns for tables, forms, statistics, and complex workflows. Material Design provides proven patterns for healthcare applications with strong support for data density and form validation.

**Key Design Principles**:
- Clarity and efficiency for medical data entry and retrieval
- Scannable information hierarchy for patient records
- Trustworthy, professional aesthetic appropriate for healthcare
- Efficient workflows minimizing clicks for common tasks

---

## Typography

**Font Family**: Roboto (via Google Fonts CDN)

**Hierarchy**:
- Page Headers: text-3xl font-medium (Patient Registry, Statistics)
- Section Headers: text-xl font-medium (Patient List, Filters, Add Patient)
- Card/Modal Titles: text-lg font-medium
- Table Headers: text-sm font-medium uppercase tracking-wide
- Body Text/Table Cells: text-base font-normal
- Labels: text-sm font-medium
- Helper Text: text-xs
- Statistics Numbers: text-4xl font-bold (large metrics)

---

## Layout System

**Spacing Units**: Use Tailwind spacing of 2, 4, 6, 8, 12, and 16 units
- Component padding: p-6 or p-8
- Section margins: mb-8
- Form field spacing: space-y-4
- Card gaps: gap-6
- Table cell padding: px-4 py-3

**Grid System**:
- Main application container: max-w-7xl mx-auto px-4
- Statistics grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Form layouts: Two-column on desktop (grid-cols-1 md:grid-cols-2), single column on mobile
- Filter sidebar: Fixed 320px width on desktop, full-width drawer on mobile

---

## Component Library

### Navigation
**Top App Bar**:
- Fixed header with elevation (shadow-md)
- Height: h-16
- Contains: Application logo/title (left), primary actions (right: Export, Import, Add Patient buttons)
- Remains visible during scroll for quick access to global actions

### Data Tables
**Patient List Table**:
- Sticky header row for scrolling through long lists
- Alternating row backgrounds for scannability
- Sortable columns (Numër Protokolli, Data Pranimit, Mosha, Gjinia, ICD-10)
- Row actions: Edit icon, Delete icon (right-aligned)
- Checkbox column (left) for multi-delete selection
- Responsive: Card-based view on mobile, full table on desktop
- Pagination: Bottom-aligned with records count (e.g., "1-50 nga 234 pacientë")

### Forms
**Patient Entry Form** (Modal or Sidebar):
- Two-column layout on desktop for efficiency
- Field groups with subtle dividers
- Input fields with floating labels
- Required field indicators (asterisk)
- Date pickers for admission/discharge dates
- Dropdown for gender selection (Mashkull/Femër)
- Dropdown for status (Në Trajtim, I Lëshuar, Vdekje, I Transferuar)
- Auto-calculated fields (Mosha, Ditë Qëndrimi) displayed as read-only with distinct styling
- Action buttons: Primary (Ruaj), Secondary (Anulo) - right-aligned

### Cards
**Statistics Cards**:
- Elevated cards (shadow-lg) with rounded corners (rounded-lg)
- Structure: Large metric number (top), label (below), supporting icon (top-right)
- Hover state with subtle elevation increase
- Grid layout for dashboard: 4 cards per row on desktop, 2 on tablet, 1 on mobile

### Filtering Panel
**Filter Sidebar**:
- Card container with sections for each filter type
- Accordion-style groups: Mosha, Gjinia, Kodi ICD-10, Statusi
- Age filter: Input fields for range (Nga-Deri) plus preset buttons (65+, 18-65, <18)
- Checkbox groups for multi-select (Gjinia, Statusi)
- ICD-10 autocomplete search
- Action buttons: Apply Filters (primary), Clear All (text button)

### Action Buttons
**Button Styles**:
- Primary: Filled buttons with shadow-sm (Shto Pacient, Ruaj, Exporto)
- Secondary: Outlined buttons (Anulo, Fshi)
- Icon buttons: For table row actions (Edit, Delete) - 40x40px touch targets
- Multi-delete: Danger-styled button appears when rows selected
- Floating Action Button: Bottom-right for quick "Add Patient" on mobile

### Modals & Dialogs
**Modal Structure**:
- Centered overlay with backdrop (backdrop-blur-sm)
- Max width: max-w-2xl for forms, max-w-md for confirmations
- Header with title and close icon
- Content area with appropriate padding (p-6)
- Footer with action buttons (right-aligned)
- Confirmation dialogs for delete actions with clear warning messages

### Statistics Dashboard
**Layout**:
- Top metrics row: 4 summary cards (Total Pacientë, Në Trajtim, Mesatare Ditë Qëndrimi, etc.)
- Chart section: Bar charts for ICD-10 distribution, Pie chart for gender distribution
- Responsive grid: Full-width charts on mobile, side-by-side on desktop
- Export button for statistics (top-right)

### Empty States
- Centered illustrations or icons
- Instructive text: "Asnjë pacient i regjistruar" with call-to-action button below
- Appears when no data matches filters or no patients exist

### Toast Notifications
- Top-right positioned (fixed)
- Success/Error states with appropriate icons
- Auto-dismiss after 4 seconds
- Messages: "Pacienti u shtua me sukses", "Gabim në fshirjen e pacientit", etc.

---

## Icons
**Library**: Material Icons (via CDN)
**Usage**:
- Navigation: home, assessment, person_add, file_download, file_upload
- Actions: edit, delete, check, close, filter_list
- Status indicators: check_circle, cancel, local_hospital, transfer_within_a_station
- Statistics: trending_up, people, calendar_today

---

## Animations
**Minimal, purposeful animations**:
- Modal enter/exit: Fade + scale (200ms ease-out)
- Button hover: Subtle elevation increase (150ms)
- Toast notifications: Slide from right (250ms)
- No scroll-triggered or decorative animations

---

## Responsive Behavior
**Breakpoints**:
- Mobile (<768px): Single column layouts, card-based table views, drawer navigation for filters
- Tablet (768px-1024px): Two-column forms, condensed table view
- Desktop (>1024px): Full multi-column layouts, sidebar filters, complete data tables

**Mobile Optimizations**:
- Bottom sheet for quick actions
- Swipe gestures for row actions
- Sticky action buttons
- Collapsible filter sections

---

## Print Styles
**Print View Requirements**:
- Remove navigation, action buttons, and interactive elements
- Optimize table layouts for paper (remove shadows, adjust spacing)
- Include header with print date and filter criteria applied
- Page breaks between major sections for multi-page reports