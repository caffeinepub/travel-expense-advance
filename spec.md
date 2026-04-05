# Travel Expense Advance

## Current State
Backend is generated with AdvanceRequest entity (destination, transportMode, estimatedAmount, tripDates, purpose, status). Frontend not yet built.

## Requested Changes (Diff)

### Add
- Hotel details section in the expense advance request:
  - Hotel name
  - Room rent per night
  - Current location (city/area)
  - Contact number
- Hotel details stored and displayed per request
- Hotel info shown in request detail view

### Modify
- Extend AdvanceRequest to include hotel fields: hotelName, hotelRent, currentLocation, contactNumber
- Dashboard table to show hotel name and location columns
- Submit form to include hotel details fields

### Remove
- N/A

## Implementation Plan
1. Regenerate backend with hotel fields added to AdvanceRequest
2. Frontend: Dashboard with KPI cards, recent requests table (with hotel name, location), and quick submit form
3. Submit form fields: destination, transport mode, hotel name, room rent, current location, contact number, trip dates, purpose, estimated total amount
4. Status badges: Pending Approval, In Review, Approved, Paid
5. View request detail modal showing all fields including hotel details
