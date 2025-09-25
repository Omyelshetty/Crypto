# Crypto Live Market & News Dashboard

A modern, minimal, and responsive crypto dashboard showing live market prices, sparkline charts, and a curated crypto news feed.

- Frontend: React + Vite + TailwindCSS + Recharts
- Backend: Flask (API gateway to CoinGecko and CryptoCompare)
- Database: None (live fetch only)

## Features
- Live top-10 market prices via CoinGecko
- Price change percentages (1h, 24h, 7d) and market cap
- Quick cards for Bitcoin and Ethereum
- Interactive price chart for a selected coin (sparkline over last 24h)
- Live news feed via CryptoCompare (auto-refresh every minute)
- Sticky gradient navbar with dark/light mode toggle

## Monorepo Layout
```
backend/       # Flask app with /api/prices, /api/news, /api/sparkline/<coin>
frontend/      # React + Vite + Tailwind dashboard
```

## Requirements
- Python 3.10+
- Node.js 20.19+ (or 22.12+). If you see a Vite Node version error, upgrade Node.
- npm

## Local Development

### 1) Backend
```bash
# In backend/
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py  # runs on http://localhost:5000
```
Endpoints:
- GET /api/health
- GET /api/prices?vs_currency=usd&per_page=10&page=1&ids=bitcoin,ethereum
- GET /api/sparkline/<coin_id>?days=1&vs_currency=usd
- GET /api/news?limit=20

### 2) Frontend
```bash
# In frontend/
# If needed, set the API base (defaults to http://localhost:5000)
# echo VITE_API_BASE=http://localhost:5000 > .env

npm install
npm run dev
```
Open `http://localhost:5173` (default Vite port).

If you get an error about Node version, upgrade to Node 20.19+ or 22.12+.

## Build
```bash
# frontend
cd frontend
npm run build
# backend has no build step; deploy as a Flask app
```

## Deployment

### Option A: Frontend on AWS Amplify Hosting
1. Push `frontend/` to a Git repository (GitHub/GitLab/CodeCommit).
2. In Amplify Console, Connect app → pick your repo/branch.
3. Configure build (Amplify auto-detects Vite):
   - Install: `npm ci`
   - Build: `npm run build`
   - Output dir: `dist`
4. Add an environment variable in Amplify: `VITE_API_BASE` → your backend URL.
5. Deploy.

### Backend Options

#### A1) AWS Lambda + API Gateway (via Amplify backend or SAM)
- Convert Flask routes using a WSGI adapter like `aws-wsgi` or use AWS Lambda Powertools + API Gateway (HTTP API) to implement endpoints.
- Ensure CORS is enabled at API Gateway and in Flask.
- Set the Amplify frontend `VITE_API_BASE` env var to the API Gateway URL.

#### A2) AWS EC2 with Gunicorn + NGINX (simple and flexible)
1. Launch an EC2 instance (Amazon Linux 2023 or Ubuntu 22.04).
2. SSH and install dependencies:
```bash
sudo dnf update -y  # or apt on Ubuntu
sudo dnf install -y python3-pip git
python3 -m venv /opt/cryptoboard/.venv
source /opt/cryptoboard/.venv/bin/activate
# pull your repo to /opt/cryptoboard
pip install -r backend/requirements.txt
```
3. Create a systemd service for Gunicorn (example: `/etc/systemd/system/cryptoboard.service`):
```ini
[Unit]
Description=CryptoBoard Flask (Gunicorn)
After=network.target

[Service]
User=ec2-user
Group=ec2-user
WorkingDirectory=/opt/cryptoboard/backend
Environment="PYTHONUNBUFFERED=1"
ExecStart=/opt/cryptoboard/.venv/bin/gunicorn -w 2 -b 0.0.0.0:5000 app:app
Restart=always

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl daemon-reload
sudo systemctl enable cryptoboard --now
```
4. Install and configure NGINX as a reverse proxy on port 80:
```nginx
server {
  listen 80;
  server_name _;

  location / {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```
5. Open security group for HTTP (80). The backend base URL becomes `http://<EC2_PUBLIC_DNS>`.
6. In Amplify, set `VITE_API_BASE` to this URL and redeploy frontend.

## Configuration
- Frontend reads the API base from `VITE_API_BASE` (fallback: `http://localhost:5000`).
- CORS is enabled in Flask for all origins by default; restrict for production if needed.

## Notes
- CoinGecko and CryptoCompare free endpoints have rate limits. The backend includes simple in-memory caching to mitigate this.
- Intervals: prices refresh ~30s, news refresh ~60s, sparkline cached ~55s.

## License
MIT
