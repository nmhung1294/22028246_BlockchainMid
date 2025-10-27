# TransferFrom Workflow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    TRANSFERFROM WORKFLOW                        │
└─────────────────────────────────────────────────────────────────┘

STEP 1: APPROVE
═══════════════════════════════════════════════════════════════
┌─────────────┐                         ┌─────────────┐
│  Account #0 │  ──── approve(500) ───> │  Account #1 │
│   (Owner)   │         MHT             │  (Spender)  │
└─────────────┘                         └─────────────┘
      │                                        │
      │  Balance: 999,999 MHT                 │  Allowance: 500 MHT
      └────────────────────────────────────────┘

CLI Command:
  npm run approve -- -- --owner 0 --spender 1 --amount 500

Web UI:
  Tab "✅ Approve" → Enter spender + amount → Sign with MetaMask


STEP 2: TRANSFERFROM
═══════════════════════════════════════════════════════════════
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│  Account #0 │         │  Account #1 │         │  Account #2 │
│   (Owner)   │ <─────  │  (Spender)  │  ─────> │ (Recipient) │
└─────────────┘  100    └─────────────┘   100   └─────────────┘
                 MHT                       MHT
      │                      │                        │
 -100 MHT              Allowance:               +100 MHT
 = 999,899 MHT         500-100=400 MHT

CLI Command:
  npm run transferFrom -- -- --spender 1 --from 0 --to 2 --amount 100

Web UI:
  Tab "💸 TransferFrom" → Enter from/to/amount → Sign with MetaMask


AFTER TRANSFERFROM
═══════════════════════════════════════════════════════════════
Account #0 (Owner):     999,899 MHT  (-100)
Account #1 (Spender):   Can still transfer 400 MHT more
Account #2 (Recipient): 100 MHT      (+100)


STEP 3: CONTINUE TRANSFERRING (OPTIONAL)
═══════════════════════════════════════════════════════════════
Account #1 can transfer up to 400 MHT more from Account #0
until allowance runs out or Owner revokes approval.

Example:
  npm run transferFrom -- -- --spender 1 --from 0 --to 2 --amount 400

After this:
  - Account #0: 999,499 MHT
  - Account #2: 500 MHT total
  - Allowance: 0 MHT (depleted)
```

---

## UI Tabs Overview

```
┌────────────────────────────────────────────────────────────┐
│                   MHT Token Manager                        │
├────────────────────────────────────────────────────────────┤
│  [🔎 Trace]  [✅ Approve]  [💸 TransferFrom]              │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  🔎 TRACE TAB                                             │
│  ─────────────────────────────────────────────────────    │
│  • View all Transfer events by wallet address            │
│  • Shows: From → To → Amount → TxHash                    │
│  • Includes both transfer() and transferFrom() calls     │
│                                                            │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ✅ APPROVE TAB                                           │
│  ─────────────────────────────────────────────────────    │
│  • Approve spender to use your tokens                    │
│  • Check allowance between owner and spender             │
│  • Required before using TransferFrom                    │
│                                                            │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  💸 TRANSFERFROM TAB                                      │
│  ─────────────────────────────────────────────────────    │
│  • Transfer tokens on behalf of owner                    │
│  • Requires prior approval from owner                    │
│  • Check remaining allowance                             │
│  • MetaMask must connect as SPENDER (not owner)          │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Smart Contract Flow

```
┌──────────────────────────────────────────────────────────────┐
│                   CRYPTO.SOL CONTRACT                        │
└──────────────────────────────────────────────────────────────┘

1. approve(address spender, uint tokens)
   ┌─────────────────────────────────────────┐
   │  allowances[owner][spender] = tokens    │
   │  emit Approval(owner, spender, tokens)  │
   └─────────────────────────────────────────┘
           │
           ▼
   Allowance stored in mapping


2. transferFrom(address from, address to, uint tokens)
   ┌──────────────────────────────────────────────────┐
   │  require(allowances[from][msg.sender] >= tokens) │
   │  require(balances[from] >= tokens)               │
   │  balances[from] -= tokens                        │
   │  balances[to] += tokens                          │
   │  allowances[from][msg.sender] -= tokens          │
   │  emit Transfer(from, to, tokens)                 │
   └──────────────────────────────────────────────────┘
           │
           ▼
   Token transferred + Allowance reduced


3. allowance(address owner, address spender) view
   ┌─────────────────────────────────────────┐
   │  return allowances[owner][spender]      │
   └─────────────────────────────────────────┘
```

---

## Error Handling

```
❌ Common Errors and Solutions
═══════════════════════════════════════════════════════════

Error: "Không đủ allowance!"
├─ Cause: Allowance < amount
├─ Check: npm run approve (owner must approve spender first)
└─ Fix: Owner increases allowance

Error: "Owner không đủ token!"
├─ Cause: Owner balance < amount
├─ Check: View balance in MetaMask or Trace tab
└─ Fix: Transfer tokens to owner first

Error: MetaMask transaction failed
├─ Cause: Wrong account connected
├─ Check: Must use SPENDER account (not owner)
└─ Fix: Switch account in MetaMask

Error: "Không tìm thấy file deployments/localhost.json"
├─ Cause: Contract not deployed
├─ Check: Hardhat node running?
└─ Fix: npm run deploy

Error: Network error / No events found
├─ Cause: Hardhat node restarted (history lost)
├─ Check: Is node still running?
└─ Fix: Keep node running continuously
```

---

## Testing Checklist

```
✅ Pre-deployment Testing
─────────────────────────────────────────────
[ ] Hardhat node running (npx hardhat node)
[ ] Contract compiled (npm run build)
[ ] Contract deployed (npm run deploy)
[ ] Token address saved in deployments/localhost.json
[ ] MetaMask connected to Hardhat Localhost (Chain ID 31337)
[ ] Test accounts imported into MetaMask

✅ Approve Testing
─────────────────────────────────────────────
[ ] CLI approve works (npm run approve)
[ ] Web UI approve button functional
[ ] Allowance check displays correct amount
[ ] MetaMask popup appears and signs transaction
[ ] Approval event logged in Trace tab

✅ TransferFrom Testing
─────────────────────────────────────────────
[ ] CLI transferFrom works (npm run transferFrom)
[ ] Web UI transferFrom button functional
[ ] Check allowance button works
[ ] Insufficient allowance error handled
[ ] Insufficient balance error handled
[ ] Success message shows correct amounts
[ ] Remaining allowance displayed after transfer
[ ] Transfer event appears in Trace tab

✅ Frontend Testing
─────────────────────────────────────────────
[ ] All 3 tabs load without errors
[ ] Tab navigation works (Trace/Approve/TransferFrom)
[ ] Forms validate input fields
[ ] Error messages display in red
[ ] Success messages display in green
[ ] MetaMask integration working
[ ] config.js reads TOKEN_ADDRESS from localhost.json
```
