# SRINAVIN | Premium 3D Developer Portfolio

Live website: **https://portfolio.srinavin.workers.dev**

Full-stack futuristic 3D portfolio website for **R. Srinavin** (`B.Sc. Computer Science`, VLB Janakiammal College of Arts and Science, Coimbatore), powered by **React + Three.js (React Three Fiber) + Cloudflare Workers + D1 Database + Static Assets**, with dedicated **Certificates Vault**, **Interactive Resume Studio**, and protected **Owner ID Admin Dashboard**.

## Live Deployment (Cloudflare Workers + D1)

- **URL:** https://portfolio.srinavin.workers.dev
- **Pages:**
  - `/` — 9-Slide Full-Screen 3D Presentation Portfolio
  - `/certificates` — Unique Verified Certificates Vault (5 certificates, live PDF/image previews, NCVRT 3-page switcher & marks breakdown)
  - `/resume` — Unique Interactive Resume Studio (3D Cyber Dossier, Clean Print/ATS A4 View, Uploaded PDF Viewer)
  - `/admin` — Protected Owner ID Studio (Certificates CRUD, Resume PDF upload/replace, Profile Photo, Education, Interests, Projects, Contact Inbox, Security Credentials)
- **Storage:** Cloudflare D1 (`srinavin-portfolio-db`) stores portfolio JSON, PBKDF2-SHA256 hashed Owner ID credentials, hashed sessions, Contact Inbox messages, and dynamic file uploads (`/uploads/dynamic/*`).

## Local Development

```bash
npm install
npm run build
npm start
```

Open **http://localhost:3001** in your browser.

## Owner ID Login

Click the **small profile photo in the top-right corner** to open **Owner ID Login**. Change the password anytime inside **Owner Studio → Security**.
