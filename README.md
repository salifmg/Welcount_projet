# Project Name

Balance and payment management application.

## Table of Contents

- [Expected Behavior](#expected-behavior)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [Installation on Older Linux / WSL](#installation-on-older-linux--wsl)
- [Website's Interface](#websites-interface)
- [Use of AI](#use-of-ai)
- [Browser Console Tests](#browser-console-tests)

---

## Expected Behavior

### Balances
- The **available balance** and the **total balance** can never be negative.
- **Money received**: the balance increases instantly.

### Payments
- **Payment issued (pending)**: the available balance, which was equal to the total balance, decreases.
- **Payment processed**: the total balance is reduced by the amount of the payment.
- **Payment exceeding the balance** (total or available): the payment is refused and the reason for the refusal is recorded.

### Duplicates
- If a payment of the same amount to the same institution (same reference) is executed several times, only the first one is counted. The others are ignored, not cancelled.

### Database
- Each payment, refusal, or duplicate corresponds to **one reference** in the database.

### Files and Folders
- A folder where everything else is stored
- `README.md`
- `decision.md`

---

## Tech Stack

- React
- Vite
- Tailwind CSS
- Express
- Axios
- SQLite

---

## Installation

### Prerequisites
- Node.js
- npm

### Steps

```bash
npm install
cd frontend && npm install
cd ../backend && npm install
cd ..
```

---

## Running the Project

Use one of the two options below, then open the link displayed in the terminal.

**Development mode:**

```bash
npm run dev
```

**Production mode:**

```bash
npm run build
npm start
```

---

## Installation on Older Linux / WSL

For Ubuntu 22.04 and any distribution with glibc < 2.38.

The prebuilt `sqlite3` binary requires glibc 2.38+. On older systems, compile it locally instead:

```bash
sudo apt install -y build-essential python3
echo "build-from-source=true" > backend/.npmrc
npm install
cd frontend && npm install
cd ../backend && npm install
cd ..
```

### If you get a `GLIBC_2.38 not found` error

If the error still appears when starting the backend:

```bash
cd backend
npm rebuild sqlite3 --build-from-source
cd ..
```

---

## Website's Interface

### Insufficient balance:
<img width="1124" height="545" alt="Screenshot 2026-12-10 at 15-59-57 frontend" src="https://github.com/user-attachments/assets/87e7862d-b902-4f20-b668-786c6320ab7c" />

### Outgoing transaction:
<img width="503" height="580" alt="Screenshot 2026-12-10 at 16-00-19 frontend" src="https://github.com/user-attachments/assets/8a3b6f37-0dd7-4e37-a5ee-268a6a3d2136" />
<img width="503" height="580" alt="Screenshot 2026-12-10 at 16-00-44 frontend" src="https://github.com/user-attachments/assets/e7f3afd6-edee-4c94-ae63-8188626efdfe" />

### Incoming transaction:
<img width="503" height="445" alt="Screenshot 2026-12-10 at 16-01-12 frontend" src="https://github.com/user-attachments/assets/48b95047-6ea4-434e-8027-771322a72ff4" />
<img width="503" height="445" alt="Screenshot 2026-12-10 at 16-01-28 frontend" src="https://github.com/user-attachments/assets/3b793662-57fe-4ab7-bc6b-5ca1d4c11d75" />

---

## Use of AI

At the start of the project, I tried not to overuse AI. I used it as a guide to choose the most suitable stack, fix bugs, and figure out where to begin, so I could be as effective as possible for the rest of the project.

Once the bare-bones version was in place, I used AI more frequently for the database structure, a straightforward and repetitive task that can waste a lot of time because of small syntax errors. I explained the context of the API and the frontend, then corrected some imperfections by hand and with its help.

The AI used throughout this project was **ChatGPT**.

---

## Browser Console Tests

- **FR8** — test for "no balance below zero"

```javascript
async function testFR8() {
  const before = await fetch("/api/transactions").then(r => r.json());

  const response = await fetch("/api/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: -(before.user.tempBalance + 1),
      label: "TEST FR8 - Negative balance"
    })
  });

  const result = await response.json();

  const after = await fetch("/api/transactions").then(r => r.json());

  console.log("API response:", result);
  console.log("TempBalance before:", before.user.tempBalance);
  console.log("TempBalance after:", after.user.tempBalance);

  console.assert(
    after.user.tempBalance >= 0,
    "FR8 FAILED: the balance is negative!"
  );

  console.assert(
    result.status === "refused",
    "FR8 FAILED: the transaction should have been refused!"
  );

  console.log("FR8 done");
}

testFR8();
```

- **FR9** — test showing that duplicates are counted once

```javascript
fetch("/api/test-duplicate", {
  method: "POST"
})
.then(r => r.json())
.then(console.log);
console.log("FR9 done");
```
