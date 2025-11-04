# ERC-721 NFT (CryptoNFT) trên Hardhat

Dự án này triển khai một NFT (Non-Fungible Token) chuẩn ERC-721 có tên `CryptoNFT (CNFT)` lên mạng Hardhat local và cung cấp giao diện web để kết nối MetaMask, mint NFT và chuyển NFT giữa các ví.

## Tính năng chính

- ✅ Smart Contract ERC-721 với OpenZeppelin
- ✅ Mint NFT với metadata URI
- ✅ Transfer NFT giữa các ví
- ✅ Kết nối MetaMask
- ✅ Giao diện web hiện đại với React
- ✅ Xem danh sách NFT của bạn
- ✅ Lịch sử giao dịch NFT

## Yêu cầu

- **Node.js** phiên bản 18 LTS (khuyến nghị) - Hardhat không hỗ trợ Node 21+
- **MetaMask** được cài đặt trong trình duyệt

## Cài đặt

```powershell
# Từ thư mục gốc của project
npm install

# Cài đặt dependencies cho frontend
cd frontend
npm install
cd ..
```

## 1. Khởi động Hardhat Node

Mở terminal và chạy:

```powershell
npx hardhat node
```

Giữ terminal này chạy. Nó sẽ in ra 20 tài khoản test và private key của chúng. Các tài khoản này chỉ dùng cho môi trường phát triển local.

**Ví dụ output:**
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
```

## 2. Deploy Smart Contract

Mở terminal mới (giữ Hardhat node chạy) và deploy contract:

```powershell
npm run deploy
```

**Output mẫu:**
```
Deployer: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

Deploying CryptoNFT...
CryptoNFT deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

Contract Info:
- Name: CryptoNFT
- Symbol: CNFT
- Mint Price: 0.01 ETH
- Max Supply: 10000
- Deployer: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

Saved deployment to: deployments\localhost.json
```

Địa chỉ contract sẽ được lưu vào file `deployments/localhost.json`.

## 3. Kết nối MetaMask với Hardhat

### Thêm mạng Hardhat vào MetaMask

1. Mở MetaMask
2. Chọn dropdown mạng (Network) ở góc trên bên trái
3. Chọn **"Add network"** > **"Add a network manually"**
4. Nhập thông tin sau:

   - **Network Name:** Hardhat Localhost
   - **New RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 31337
   - **Currency Symbol:** ETH
   - **Block Explorer URL:** (để trống)

5. Nhấn **Save**

### Import tài khoản Hardhat vào MetaMask

1. Từ terminal đang chạy Hardhat node, copy **Private Key** của tài khoản bạn muốn dùng (ví dụ Account #0)
2. Trong MetaMask:
   - Click vào icon avatar/tài khoản
   - Chọn **"Import Account"**
   - Paste private key vừa copy
   - Nhấn **Import**
3. Bạn sẽ thấy số dư ~10000 ETH trên mạng Hardhat

**⚠️ Cảnh báo:** Private key này chỉ dùng cho môi trường local test. KHÔNG BAO GIỜ dùng trên mainnet!

## 4. Chạy Frontend

Mở terminal mới và chạy:

```powershell
cd frontend
npm run dev
```

Trình duyệt sẽ tự động mở tại `http://localhost:5173`

## 5. Sử dụng ứng dụng

### Kết nối ví

1. Trên giao diện web, nhấn nút **"🦊 Connect MetaMask"**
2. MetaMask sẽ hiện popup yêu cầu kết nối
3. Chọn tài khoản và nhấn **Connect**
4. Bạn sẽ thấy địa chỉ ví và số lượng NFT hiện có

### Tab 🎨 Mint

Mint NFT mới:

1. Nhập **Token URI** (metadata của NFT)
   - Ví dụ: `ipfs://QmExample123456789`
   - Hoặc: `https://example.com/metadata/1.json`
2. Nhấn **"🎨 Mint NFT"**
3. MetaMask sẽ popup yêu cầu xác nhận giao dịch
4. Xác nhận và đợi giao dịch hoàn tất
5. NFT sẽ được chuyển vào ví của bạn

**Chi phí:** 0.01 ETH + gas fee

### Tab 🖼️ My NFTs

Xem danh sách NFT bạn sở hữu:

1. Nhấn **"🔄 Làm mới"** để cập nhật danh sách
2. Tất cả NFT của bạn sẽ hiển thị dưới dạng card
3. Mỗi card hiển thị:
   - Token ID
   - Token URI

### Tab 📤 Transfer

Chuyển NFT cho người khác:

1. Nhập **Token ID** của NFT bạn muốn chuyển
2. Nhập **Địa chỉ người nhận** (0x...)
3. Nhấn **"📤 Transfer NFT"**
4. MetaMask sẽ popup yêu cầu xác nhận
5. Xác nhận và đợi giao dịch hoàn tất

**⚠️ Lưu ý:**
- Bạn chỉ có thể transfer NFT mà bạn sở hữu
- Kiểm tra kỹ địa chỉ người nhận
- Giao dịch KHÔNG THỂ hoàn tác

### Tab 📜 History

Xem lịch sử tất cả các giao dịch NFT:

1. Danh sách tự động load khi vào tab
2. Nhấn **"🔄 Làm mới"** để cập nhật
3. Dùng ô tìm kiếm để lọc theo địa chỉ hoặc Token ID
4. Bảng hiển thị:
   - Token ID
   - Địa chỉ gửi (From)
   - Địa chỉ nhận (To)
   - Thời gian
   - Transaction Hash

## Scripts Command Line

### Mint NFT qua script

```powershell
npx hardhat run scripts/mint.js --network localhost
```

NFT sẽ được mint cho tài khoản đầu tiên (Account #0) với URI mẫu.

### Transfer NFT qua script

```powershell
npx hardhat run scripts/transferNFT.js --network localhost -- --tokenId 1 --to 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
```

**Parameters:**
- `--tokenId`: ID của NFT muốn chuyển
- `--to`: Địa chỉ người nhận

## Cấu trúc Project

```
├── contracts/
│   ├── CryptoNFT.sol          # Smart contract ERC-721
│   └── Crypto.sol             # (Old ERC-20 - có thể xóa)
├── scripts/
│   ├── deploy.js              # Script deploy contract
│   ├── mint.js                # Script mint NFT
│   └── transferNFT.js         # Script transfer NFT
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # React app chính
│   │   ├── config.js          # Cấu hình contract address & ABI
│   │   └── main.jsx           # Entry point
│   ├── index.html
│   └── package.json
├── deployments/
│   └── localhost.json         # Địa chỉ contract sau khi deploy
├── hardhat.config.js          # Cấu hình Hardhat
├── package.json
└── README.md
```

## Thông tin Contract

- **Tên:** CryptoNFT
- **Symbol:** CNFT
- **Standard:** ERC-721
- **Mint Price:** 0.01 ETH
- **Max Supply:** 10,000 NFTs
- **Network:** Hardhat Local (Chain ID: 31337)

## Các hàm chính của Smart Contract

### Mint Functions
- `mintNFT(address to, string uri)` - Mint NFT với phí 0.01 ETH
- `mintNFTFree(address to, string uri)` - Mint miễn phí (chỉ owner)

### Transfer Functions
- `transferNFT(address from, address to, uint256 tokenId)` - Transfer NFT
- `safeTransferFrom(address from, address to, uint256 tokenId)` - Transfer an toàn

### View Functions
- `balanceOf(address owner)` - Số lượng NFT của một địa chỉ
- `ownerOf(uint256 tokenId)` - Chủ sở hữu của NFT
- `tokenURI(uint256 tokenId)` - Metadata URI của NFT
- `tokensOfOwner(address owner)` - Danh sách token ID của owner
- `totalSupply()` - Tổng số NFT đã mint

### Admin Functions (chỉ owner)
- `setMintPrice(uint256 newPrice)` - Thay đổi giá mint
- `withdraw()` - Rút ETH từ contract

## Troubleshooting

### Lỗi: "Nonce too high"
**Giải pháp:** Reset MetaMask
1. MetaMask > Settings > Advanced
2. Scroll xuống > "Clear activity and nonce data"
3. Confirm

### Lỗi: "Cannot read properties of undefined"
**Giải pháp:** Đảm bảo đã deploy contract và file `deployments/localhost.json` tồn tại

### Lỗi: "Insufficient funds"
**Giải pháp:** Đảm bảo tài khoản có đủ ETH (cần ít nhất 0.01 ETH + gas fee)

### Frontend không kết nối được
**Giải pháp:**
1. Kiểm tra Hardhat node đang chạy
2. Kiểm tra MetaMask đã chọn đúng mạng "Hardhat Localhost"
3. Refresh trang web

## Metadata NFT

Token URI thường trỏ đến file JSON có format:

```json
{
  "name": "My NFT #1",
  "description": "This is my first NFT",
  "image": "ipfs://QmImageHash",
  "attributes": [
    {
      "trait_type": "Color",
      "value": "Blue"
    }
  ]
}
```

Bạn có thể:
- Upload lên IPFS: `ipfs://QmHash`
- Dùng URL thông thường: `https://example.com/nft/1.json`
- Dùng data URI: `data:application/json;base64,...`

## Technologies

- **Solidity** ^0.8.20
- **Hardhat** - Ethereum development environment
- **OpenZeppelin Contracts** - Thư viện smart contract chuẩn
- **React** - Frontend framework
- **Ethers.js** v6 - Ethereum library
- **Vite** - Build tool

## License

MIT

## Tác giả

Bài tập Blockchain - ERC-721 NFT Implementation

---

**⚠️ QUAN TRỌNG:** Project này chỉ dùng cho mục đích học tập và phát triển. KHÔNG deploy lên mainnet mà không kiểm tra kỹ lưỡng!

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
