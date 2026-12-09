# LifeDrop Agency — Hospital Blood Support Network

An offline-ready web application built for **agency, tribal, and rural areas** to connect remote PHCs, CHCs, Area Hospitals, and local volunteer blood donors.

## Features

- **Quick Emergency Match**: Instantly check compatible donor blood groups and live available donor counts.
- **Nearest Blood Center Finder & Attender Checklist**: Find the closest hospital or blood storage unit with sufficient units (with optional GPS location detection) and follow the 4-step collection checklist before traveling.
- **Urgent Hospital Blood Requests (SOS Feed)**: View, publish, mark fulfilled, and share emergency requests via one-tap **WhatsApp** or **SMS** alerts.
- **Local Volunteer Donor Network**: Search donors by blood group (exact or compatible) and mandal/village, toggle donor availability (`Available Now` / `Resting`), and register new donors.
- **PHC & Blood Bank Directory**: Inspect reported unit stock across Area Hospitals, CHCs, and PHCs with direct coordinator call links.
- **Interactive Compatibility Checker**: Verify safe receive/donate blood group compatibility before patient transport.
- **Offline Browser Persistence**: Works directly in the browser without requiring a backend server; new donors, SOS requests, and checklist progress are saved in `localStorage`.

## How to Run

### Option 1: Open directly (Offline)
Double-click `index.html` in File Explorer to open it in any modern browser.

### Option 2: Run with a local web server
Using Node.js:
```powershell
npx serve .
```
Or using Python:
```powershell
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
