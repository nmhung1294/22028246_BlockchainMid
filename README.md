# ERC-20 (MHT) on Hardhat

This project deploys a simple ERC-20-like token `Crypto (MHT)` to a local Hardhat network and shows how to connect MetaMask, import the token, and transfer between accounts.

Important: This token uses decimals = 0, so no fractional amounts.

## Prerequisites
- Node.js 18 LTS recommended (Hardhat does not support Node 21+). If you see a Node version warning, consider installing Node 18.
- MetaMask installed in your browser.

## Install

```powershell
# From this folder
npm install
```

## Start a local Hardhat node

```powershell
npx hardhat node
```

Keep this running. It will print 20 test accounts and private keys. These are for local development only.

## Deploy the token
Open a new PowerShell terminal (leave the node running) and run:

```powershell
npm run deploy
```

You will see the deployed address and a file saved at `deployments/localhost.json` containing the address. Example output:
```
Crypto deployed to: 0x...
Saved deployment to: deployments/localhost.json
```

## Connect MetaMask to Hardhat
1. Open MetaMask > Network selector > Add network > Add a network manually.
2. Enter:
   - Network Name: Hardhat Localhost
   - New RPC URL: http://127.0.0.1:8545
   - Chain ID: 31337
   - Currency Symbol: ETH
   - Block Explorer URL: (leave blank)
3. Save.

## Import a Hardhat account into MetaMask
1. From the terminal running the Hardhat node, copy a Private Key (e.g., Account #0).
2. In MetaMask, click your avatar > Import Account > paste the private key.
3. You should see ~10000 ETH on the Hardhat network.

## Import the MHT token into MetaMask
1. Copy the token address from the deploy step (or open `deployments/localhost.json`).
2. In MetaMask (on Hardhat network), click Import tokens > Custom token:
   - Token contract address: <your deployed address>
   - Token symbol: MHT
   - Decimals: 0
3. Confirm and you should see the MHT balance on the imported account (initially 999,999 at Account #0).

## Transfer tokens using a script
With the node still running and the token deployed, run:

```powershell
npm run transfer
```

- The script reads the address from `deployments/localhost.json` and transfers 123 MHT from Account #0 to Account #1.
- Output shows balances before/after.

If you want to target a different deployed address:
```powershell
$env:TOKEN_ADDRESS = "0xYourTokenAddress"; npm run transfer
```

## Transfer tokens in MetaMask
1. In MetaMask, switch to the account holding MHT (e.g., Account #0).
2. Select the MHT asset, click Send, choose a recipient (e.g., the address of Account #1), and enter an integer amount (decimals = 0).
3. Confirm. You should see the receiver's MHT balance increase.

## Approve token spending (Allowance)

### Using command line script
Allow another address to spend your tokens on your behalf:

```powershell
npx hardhat run scripts/approve.js --network localhost -- --owner 0 --spender 1 --amount 500
```

Parameters:
- `--owner`: Account index (0-19) or full address that owns the tokens
- `--spender`: Account index or address that will be allowed to spend
- `--amount`: Number of tokens to approve

Or use the npm script:
```powershell
npm run approve
```

### Check allowance
To check how many tokens an address is allowed to spend, you can use the web interface (see below) or Hardhat console:

```powershell
npx hardhat console --network localhost
```

Then run:
```javascript
const crypto = await ethers.getContractAt("Crypto", "<token_address>");
await crypto.allowance("<owner_address>", "<spender_address>");
```

### Using the web interface
1. Start the frontend (see Frontend section below).
2. Click on the "✅ Approve" tab.
3. Enter owner address, spender address, and amount.
4. Click "Approve (MetaMask)" - MetaMask will pop up for signature.
5. Or use "Kiểm tra Allowance" to check current allowance between two addresses.

## TransferFrom - Spend approved tokens

TransferFrom allows an approved spender to transfer tokens on behalf of the owner.

### Prerequisites
1. Owner must first **approve** the spender (see Approve section above).
2. The spender account must have the allowance.

### Using command line script
```powershell
npm run transferFrom -- -- --spender 1 --from 0 --to 2 --amount 50
```

Parameters:
- `--spender`: Account index (0-19) or address that has been approved
- `--from`: Owner's account index or address (who approved the spender)
- `--to`: Recipient account index or address
- `--amount`: Number of tokens to transfer

**Example workflow:**
1. Account #0 approves Account #1 for 500 MHT:
   ```powershell
   npm run approve -- -- --owner 0 --spender 1 --amount 500
   ```

2. Account #1 transfers 50 MHT from Account #0 to Account #2:
   ```powershell
   npm run transferFrom -- -- --spender 1 --from 0 --to 2 --amount 50
   ```

### Using the web interface
1. Start the frontend (see Frontend section below).
2. Click on the "💸 TransferFrom" tab.
3. Enter:
   - **Owner address** (from): The account that approved you
   - **Recipient address** (to): Where to send tokens
   - **Amount**: Number of tokens
4. Click "TransferFrom (MetaMask)" - must be signed by the spender account.
5. The allowance will be reduced automatically.

**Note**: Your MetaMask must be connected with the **spender** account (not the owner account).

## Frontend - Trace & Approve UI

A React web interface is available for tracing transactions and managing approvals.

### Install frontend dependencies
```powershell
cd frontend
npm install
```

### Run the frontend
```powershell
npm run dev
```

Then open your browser at `http://localhost:5173`.

### Features
- **🦊 Wallet Connection**:
  - Connect MetaMask wallet with one click
  - Display connected wallet address and MHT balance
  - Automatic reconnection on page refresh
  - Disconnect wallet button
  - Account change detection
  
- **🔎 Trace Tab**: Enter a wallet address to view all MHT transfer history (sent/received).
- **✅ Approve Tab**: 
  - Approve another address to spend your tokens (requires MetaMask).
  - Check allowance between owner and spender addresses.
- **💸 TransferFrom Tab**:
  - Transfer tokens on behalf of an owner (requires prior approval).
  - Check allowance before transferring.
  - Displays remaining allowance after transfer.
  - **View Transfer History**: Shows all transfer events involving a specific address (both as owner and recipient), helping track transferFrom operations.

**Note**: Make sure the Hardhat node is running and the token is deployed before using the frontend.

## Troubleshooting
This repository includes `CryptoICO` for demonstration, but token transfers from it are locked until `tokenTradeStart` (one week after `saleEnd`). For quick local testing, deploy and interact with `Crypto` (already configured by `scripts/deploy.js`).

## Troubleshooting
- Node version warning: install Node 18 LTS. On Windows, you can use nvm-windows to switch versions.
- MetaMask shows zero token balance: ensure you imported the correct account (private key) and the correct token address, and that your Hardhat node is still running.
- Port already in use: stop other nodes or kill `node.exe` processes, then run `npx hardhat node` again.
