# 🚀 UrCrypt - Complete Cryptocurrency Platform

A modern, full-stack cryptocurrency platform with a **Python/FastAPI** backend and **React/TypeScript** frontend.

---

## 📁 Project Structure

```text
Ur_Crypt/
├── backend-python/          Python/FastAPI Backend
├── frontend/                React/TypeScript Frontend
├── contracts/               Solidity Smart Contracts
├── docker/                  Docker Configurations
└── README.md                Project Documentation
```

---

## 🛠️ Tech Stack

### Backend

* Python 3.10+
* FastAPI
* MongoDB
* Motor (Async MongoDB Driver)
* Web3.py
* PyJWT

### Frontend

* React 18
* TypeScript
* Redux Toolkit
* Material UI (MUI)
* Recharts

---

## ✨ Features

### Authentication & Security

* User Registration & Login
* JWT-Based Authentication
* Password Recovery
* Optional Two-Factor Authentication (2FA)
* Secure Session Management

### Wallet Management

* Multi-Chain Wallet Support
* Ethereum, Polygon, BNB Chain, Arbitrum, and Base Integration
* Wallet Import & Account Management
* Balance Tracking Across Supported Networks

### Market Intelligence

* Real-Time Cryptocurrency Prices
* Interactive Market Charts
* Asset Search & Discovery
* Detailed Coin Information

### Trading Simulation

* Buy & Sell Order Placement
* Order History Tracking
* Portfolio Performance Monitoring
* Transaction Analytics

### User Profiles

* Account Management
* Identity Verification Workflows
* Payment & Billing Settings
* Social Authentication Integration

### User Experience

* Modern Responsive Interface
* Dashboard Analytics
* Portfolio Visualization
* Mobile-Friendly Design

---

## ⚡ Quick Start Guide

### Prerequisites

Before starting, ensure you have:

* Python 3.10 or later
* Node.js 18 or later
* npm or yarn
* MongoDB (Local) or MongoDB Atlas Account

---

## 1️⃣ Database Configuration

Choose one of the following options.

### Option A: Local MongoDB (Recommended for Development)

Install and start MongoDB locally.

Update `backend-python/.env`:

```env
MONGODB_URL=mongodb://localhost:27017/ur_crypt
DATABASE_NAME=ur_crypt
```

---

### Option B: MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Configure network access.
4. Obtain your connection string.

Update `backend-python/.env`:

```env
MONGODB_URL=<YOUR_MONGODB_ATLAS_CONNECTION_STRING>
DATABASE_NAME=ur_crypt
```

---

## 2️⃣ Backend Setup

Navigate to the backend directory:

```bash
cd backend-python
```

Create environment configuration:

```bash
cp .env.example .env
```

Update environment variables as required.

### Activate Virtual Environment

Windows (PowerShell):

```powershell
..\ .venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
source ../.venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Start Backend Server

```bash
python -m app.main
```

Backend will run at:

```text
http://localhost:5000
```

API Documentation:

```text
http://localhost:5000/api/docs
```

---

## 3️⃣ Frontend Setup

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:5173
```

If you encounter caching issues, perform a hard refresh:

```text
Ctrl + Shift + R
```

---

## 🔧 Troubleshooting

### MongoDB Connection Issues

Ensure:

* MongoDB service is running.
* Connection string is valid.
* Network access rules allow connections.
* Database credentials are correct.

Update dependencies if necessary:

```bash
pip install --upgrade pymongo motor certifi
```

---

### Missing Python Dependencies

Error:

```text
ModuleNotFoundError
```

Solution:

```bash
pip install -r requirements.txt
```

Ensure the virtual environment is activated before running the application.

---

### Port Already in Use

Windows:

```cmd
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

macOS / Linux:

```bash
lsof -ti:5000 | xargs kill -9
```

---

## 🔒 Security

### Important

* Never commit `.env` files.
* Never commit database credentials.
* Never commit API keys.
* Never commit JWT secrets.
* Never commit encryption keys.
* Never commit wallet private keys.
* Never commit seed phrases.
* Never commit production configuration files.

### Recommended

Store all secrets using environment variables and secure secret management solutions for production deployments.

Example:

```env
JWT_SECRET=<YOUR_SECRET>
ENCRYPTION_KEY=<YOUR_ENCRYPTION_KEY>
API_KEY=<YOUR_API_KEY>
```

---

## 🌐 Environment Variables

Example configuration:

```env
MONGODB_URL=<DATABASE_CONNECTION_STRING>
DATABASE_NAME=ur_crypt

JWT_SECRET=<JWT_SECRET>
ENCRYPTION_KEY=<ENCRYPTION_KEY>

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
```

---

## 🚀 Deployment

### Backend

Supported platforms:

* Render
* Railway
* AWS
* Azure
* DigitalOcean
* Self-Hosted VPS

### Frontend

Supported platforms:

* Netlify
* Vercel
* AWS Amplify
* Cloudflare Pages

---

## 📈 Roadmap

* Advanced Portfolio Analytics
* Multi-Wallet Support
* Real-Time Notifications
* Enhanced Trading Simulation
* DeFi Integrations
* NFT Portfolio Tracking
* Staking Dashboard
* Mobile Application
* AI-Powered Market Insights

---

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Submit a pull request.

Please follow project coding standards and include appropriate documentation.

---

## 📄 License

This project is licensed under the MIT License.

---

## ⭐ Support

If you find this project useful, consider starring the repository and contributing to its development.
