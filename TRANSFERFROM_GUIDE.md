# TransferFrom Feature - Hướng dẫn sử dụng

## Giới thiệu
TransferFrom là tính năng cho phép một địa chỉ **được approve** (spender) chuyển token thay mặt cho chủ sở hữu (owner) sang người nhận khác.

## Quy trình cơ bản

### Bước 1: Owner approve cho Spender
Trước tiên, chủ sở hữu token phải approve (cho phép) một địa chỉ khác được tiêu một số lượng token nhất định.

**CLI:**
```powershell
npm run approve -- -- --owner 0 --spender 1 --amount 500
```

**Web UI:**
1. Vào tab "✅ Approve"
2. Nhập địa chỉ spender và số lượng token
3. Ký giao dịch bằng MetaMask (phải dùng tài khoản owner)

### Bước 2: Spender thực hiện TransferFrom
Sau khi được approve, spender có thể chuyển token từ owner sang người nhận.

**CLI:**
```powershell
npm run transferFrom -- -- --spender 1 --from 0 --to 2 --amount 50
```

**Web UI:**
1. Vào tab "💸 TransferFrom"
2. Nhập:
   - **Owner address (From)**: Địa chỉ của người đã approve bạn
   - **Recipient address (To)**: Địa chỉ người nhận
   - **Amount**: Số lượng token (không được vượt quá allowance)
3. Ký giao dịch bằng MetaMask (phải dùng tài khoản spender)

## Ví dụ thực tế

### Scenario: Account #0 cho phép Account #1 chuyển 500 MHT

**Bước 1: Account #0 approve**
```powershell
# Account #0 approve cho Account #1
npm run approve -- -- --owner 0 --spender 1 --amount 500
```

Output:
```
✅ Approve thành công!
   Allowance mới: 500 MHT
```

**Bước 2: Account #1 chuyển 100 MHT từ Account #0 sang Account #2**
```powershell
# Account #1 (spender) chuyển token từ Account #0 sang Account #2
npm run transferFrom -- -- --spender 1 --from 0 --to 2 --amount 100
```

Output:
```
✅ TransferFrom thành công!
   Balance Owner (0x...):
      Trước: 999999 MHT
      Sau:  999899 MHT
   Balance Recipient (0x...): 100 MHT
   Allowance còn lại: 400 MHT
```

**Bước 3: Account #1 có thể tiếp tục chuyển tối đa 400 MHT nữa**

## Web Interface

### TransferFrom Tab
- **Form fields:**
  - `Địa chỉ Owner (From)`: Địa chỉ ví đã approve cho bạn
  - `Địa chỉ Recipient (To)`: Địa chỉ ví người nhận
  - `Số lượng Token`: Số token muốn chuyển
  
- **Buttons:**
  - `TransferFrom (MetaMask)`: Thực hiện chuyển token (cần ký bằng MetaMask)
  - `Kiểm tra Allowance`: Xem số token bạn được phép chuyển

### Giao diện hiển thị:
- ✅ Thông báo thành công (màu xanh)
- ❌ Thông báo lỗi (màu đỏ)
- 📊 Allowance còn lại sau khi chuyển

## Lưu ý quan trọng

1. **Phải approve trước khi transferFrom**
   - Nếu chưa approve, giao dịch sẽ thất bại với lỗi "Không đủ allowance"

2. **Spender phải ký giao dịch**
   - Khi dùng Web UI, MetaMask phải kết nối với tài khoản spender (không phải owner)

3. **Allowance tự động giảm**
   - Sau mỗi lần transferFrom, allowance sẽ giảm theo số lượng token đã chuyển
   - Ví dụ: Approve 500 → TransferFrom 100 → Allowance còn 400

4. **Kiểm tra balance của owner**
   - Owner phải có đủ token trước khi spender thực hiện transferFrom
   - Nếu owner không đủ token, giao dịch sẽ thất bại

## Use Cases thực tế

### 1. Exchange/DEX
- User approve cho smart contract của sàn
- Sàn gọi transferFrom để thực hiện giao dịch swap

### 2. Payment Gateway
- Merchant approve cho payment processor
- Payment processor tự động thu tiền định kỳ

### 3. Automated Trading Bot
- User approve cho bot
- Bot tự động chuyển token theo chiến lược

### 4. Multi-signature Wallet
- Co-signers approve cho multisig contract
- Contract thực hiện transferFrom sau khi đủ chữ ký

## Kiểm tra trạng thái

### Xem allowance hiện tại
**Web UI:**
1. Tab "💸 TransferFrom"
2. Nhập địa chỉ owner
3. Click "Kiểm tra Allowance"

**CLI (Hardhat console):**
```javascript
npx hardhat console --network localhost

const crypto = await ethers.getContractAt("Crypto", "0x...");
const allowance = await crypto.allowance("owner_address", "spender_address");
console.log(allowance.toString());
```

### Xem lịch sử Transfer
1. Tab "🔎 Trace"
2. Nhập địa chỉ ví
3. Xem tất cả giao dịch gửi/nhận (bao gồm cả transferFrom)

## Troubleshooting

### Lỗi: "Không đủ allowance"
- **Nguyên nhân**: Chưa approve hoặc allowance đã hết
- **Giải pháp**: Owner cần approve lại cho spender

### Lỗi: "Owner không đủ token"
- **Nguyên nhân**: Owner không có đủ token trong ví
- **Giải pháp**: Chuyển token cho owner trước

### Lỗi: MetaMask không popup
- **Nguyên nhân**: Đang dùng sai tài khoản
- **Giải pháp**: Switch sang tài khoản spender trong MetaMask

### TransferFrom không hiển thị trong Trace
- **Nguyên nhân**: Event Transfer vẫn được emit bình thường
- **Giải pháp**: TransferFrom cũng tạo Transfer event → sẽ hiển thị trong tab Trace

## Files liên quan

- `scripts/transferFrom.js` - CLI script để thực hiện transferFrom
- `frontend/src/App.jsx` - TransferFromTab component (dòng 233-373)
- `frontend/src/config.js` - ABI definition có function transferFrom
- `contracts/Crypto.sol` - Smart contract với function transferFrom

## Technical Details

### Function Signature
```solidity
function transferFrom(address from, address to, uint tokens) public returns (bool success)
```

### ERC-20 Standard
- TransferFrom là một phần của chuẩn ERC-20
- Emit event `Transfer(from, to, tokens)`
- Tự động giảm allowance sau khi thành công

### Gas Usage
- Chi phí gas tương đương với transfer() thông thường
- Có thêm cost để update allowance mapping
