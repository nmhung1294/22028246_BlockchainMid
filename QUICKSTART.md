# Hướng dẫn nhanh - ERC-721 NFT

## Khởi động nhanh trong 5 phút

### Bước 1: Cài đặt dependencies
```powershell
npm install
cd frontend
npm install
cd ..
```

### Bước 2: Khởi động Hardhat Node
```powershell
npx hardhat node
```
Giữ terminal này chạy!

### Bước 3: Deploy contract (Terminal mới)
```powershell
npm run deploy
```

### Bước 4: Kết nối MetaMask
1. Thêm mạng Hardhat:
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   
2. Import tài khoản:
   - Copy Private Key từ terminal Hardhat node
   - MetaMask > Import Account

### Bước 5: Chạy Frontend
```powershell
cd frontend
npm run dev
```

### Bước 6: Sử dụng
1. Mở http://localhost:5173
2. Connect MetaMask
3. Mint NFT với URI: `ipfs://QmExample123`
4. Xem NFT trong tab "My NFTs"
5. Transfer NFT cho địa chỉ khác

## Scripts nhanh

### Mint NFT qua script
```powershell
npm run mint
```

### Transfer NFT qua script
```powershell
npm run transferNFT -- --tokenId 1 --to 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
```

## Troubleshooting

### Reset MetaMask nếu lỗi nonce
MetaMask > Settings > Advanced > Clear activity and nonce data

### Compile contract
```powershell
npm run build
```

### Kiểm tra địa chỉ contract
```powershell
cat deployments/localhost.json
```

## Thông tin quan trọng

- **Mint Price:** 0.01 ETH
- **Max Supply:** 10,000 NFTs
- **Network:** Hardhat Local (Chain ID: 31337)
- **Symbol:** CNFT

## Địa chỉ test Hardhat

Sau khi chạy `npx hardhat node`, bạn sẽ có 20 tài khoản với 10,000 ETH mỗi tài khoản.

**Account #0:** `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`  
**Account #1:** `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`

## Lưu ý

⚠️ **Chỉ dùng cho học tập!** Không deploy lên mainnet mà không audit kỹ lưỡng.

📚 **Đọc README.md** để biết hướng dẫn chi tiết hơn.
