# Rently

A rental marketplace where people rent out things they own, such as laptops, cameras and stage lights. A renter books an item, the money is held until the item comes back, and an admin settles any dispute.

**Live demo:** https://rently-marketplace.vercel.app

On the login page, choose **Renter**, **Owner** or **Admin** to look around without signing up. The first visit can be slow if the free server is asleep.

> This is a demo. Payments are simulated, no ID card is requested, and all data is invented and reset regularly.

## What it does

- **Renters** search by city and category, book dates, pay from a wallet, chat with the owner and leave reviews.
- **Owners** list items with photos, accept or decline requests, confirm returns and report damage.
- **Admins** see platform statistics, users, conversations, withdrawals and disputes.

## How the money works

1. The renter pays the rental fee plus a refundable deposit. Both are held in escrow.
2. When the owner confirms the return, the owner gets the fee minus 10% commission and the renter gets the deposit back.
3. If the owner reports damage, the deposit stays locked until an admin splits it between the two.

## Technical overview

| Part | Built with | Hosted on |
| --- | --- | --- |
| Website | React 19, Vite, Tailwind CSS 4 | Vercel |
| API and live chat | Node.js, Express 5, Socket.io | Railway |
| Database | MySQL (mysql2) | TiDB Cloud |
| Images | Cloudinary | Cloudinary |

Points worth a look in the code:

- **Wallet operations run in transactions with row locks**, so pressing Pay twice cannot charge twice ([Wallet.js](Backend/Src/Models/Wallet.js)).
- **The server works out every price** from the product row and ignores the total sent by the browser ([rentalPrice.js](Backend/Src/utils/rentalPrice.js)).
- **Two overlapping requests cannot both be accepted**, because the product row is locked first ([RentalRequests.Controller.js](Backend/Src/Controllers/Rentals/RentalRequests.Controller.js)).
- **Socket.io connections are authenticated**, and the sender always comes from the token ([socketHandler.js](Backend/Src/Socket/socketHandler.js)).
- **Uploads are checked by type, size and file signature**, then stored on Cloudinary. The database keeps only the link.

### Features that are off in the public demo

- **ID verification.** The full version reads an Egyptian national ID with Python, EasyOCR and OpenCV ([extract_id.py](Backend/Src/Python/extract_id.py)). The demo simulates this step and never asks for an ID. To use the real flow, set `KYC_MODE=ocr` on the API and `VITE_KYC_MODE=ocr` on the website, and run `pip install easyocr opencv-python torch torchvision`.
- **Email codes.** The demo shows the sign-up code on screen, and password reset is disabled. Set `OTP_MODE=smtp` to send real emails.
- **AI assistant.** With `GEMINI_API_KEY` set, the chatbot answers with Google Gemini. Without it, the chatbot does a plain product search.

## Run it locally

You need Node.js 20 or newer and MySQL 8.

**1. API**

```bash
cd Backend
npm install
cp .env.example .env
npm run dev
```

In `.env`, set at least `JWT_SECRET` (32 characters or more), `DB_USER`, `DB_PASSWORD` and `DB_NAME`. The first start creates the database, the tables and the demo data.

**2. Website**, in a second terminal

```bash
cd FrontEnd
npm install
npm run dev
```

Open http://localhost:5173. The website looks for the API at http://localhost:9000 unless `VITE_API_URL` says otherwise.

**Reset the demo data.** This deletes everything in the database:

```bash
npm run db:reset -- --yes
```

## Photos

Some of the product photos in `FrontEnd/public/seed` are free CC0 photos from StockSnap and Openverse.

## Deploy

1. **TiDB Cloud:** create a Starter cluster and copy the host, user and password. The port is 4000 and TLS is required (`DB_SSL=true`).
2. **Cloudinary:** copy the cloud name, API key and API secret.
3. **Railway:** create a project from this repository, set the root directory to `/Backend`, and add the variables listed in [Backend/.env.example](Backend/.env.example). Railway fills in some of them from [render.yaml](render.yaml), which also works as a Render Blueprint.
4. **Vercel:** import this repository, set the root directory to `FrontEnd`, and set `VITE_API_URL` to the Railway address.
5. **Railway again:** set `CLIENT_URL` to the Vercel address.

All variables are listed in [Backend/.env.example](Backend/.env.example) and [FrontEnd/.env.example](FrontEnd/.env.example).
