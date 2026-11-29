# Tambayan WiFi Portal

A captive portal WiFi management system with client connection flow and admin dashboard.

## Flow

### 1. Client Connects (Phone)
- Joins Tambayan WiFi (open network)
- Captive portal opens
- Taps "Connect"
- Camera opens to scan counter QR code
- If QR valid → request sent with code (e.g., A-0427)
- Shows code to staff while waiting for approval

### 2. Admin Decides (Dashboard)
- New request appears with code + device + MAC address
- Admin picks time plan paid for (1 hr / 3 hrs / 1 day)
- If paid → Accept
- If not → Decline

### 3. Client Result (Phone)
- **Approved**: Connected with countdown timer
- **Declined**: Option to pay and retry or leave
- **Time ran out**: Session ended, can reconnect
- **Admin disconnect**: Staff can manually disconnect

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS v4
- Lucide React Icons

## Getting Started

```bash
npm install
npm run dev    # Development
npm run build  # Production build
```

## Views

Toggle between **Client** and **Admin** views using the top navigation bar to simulate the full flow.

## License

MIT
