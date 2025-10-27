import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { TOKEN_ADDRESS, ABI } from "./config";

function TraceTab() {
  const [address, setAddress] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleTrace(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    setHistory([]);
    try {
      if (!ethers.isAddress(address)) {
        setError("Địa chỉ ví không hợp lệ!");
        setLoading(false);
        return;
      }
      const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, provider);
      const filter = contract.filters.Transfer();
      const logs = await contract.queryFilter(filter, 0, "latest");
      const result = logs.filter(
        (log) =>
          log.args.from.toLowerCase() === address.toLowerCase() ||
          log.args.to.toLowerCase() === address.toLowerCase()
      );
      if (result.length === 0) {
        setError("Không có giao dịch nào liên quan đến địa chỉ này.");
      } else {
        setSuccess("Tìm thấy giao dịch liên quan.");
        setHistory(result);
      }
    } catch (err) {
      setError("Lỗi truy vấn: " + err.message);
    }
    setLoading(false);
  }

  return (
    <>
      <form onSubmit={handleTrace} style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Nhập địa chỉ ví (0x...)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          style={{ flex: 1, padding: 10, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#1976d2", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer" }}
        >
          {loading ? "Đang truy vấn..." : "Trace"}
        </button>
      </form>
      {error && <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginBottom: 12 }}>{error}</div>}
      {success && <div style={{ color: "#388e3c", background: "#e8f5e9", borderRadius: 6, padding: 12, marginBottom: 12 }}>{success}</div>}
      {history.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "#fafafa", borderRadius: 8, overflow: "hidden" }}>
            <thead style={{ background: "#1976d2", color: "#fff" }}>
              <tr>
                <th style={{ padding: 8, fontWeight: 600 }}>Block</th>
                <th style={{ padding: 8, fontWeight: 600 }}>Tx Hash</th>
                <th style={{ padding: 8, fontWeight: 600 }}>Từ</th>
                <th style={{ padding: 8, fontWeight: 600 }}>Đến</th>
                <th style={{ padding: 8, fontWeight: 600 }}>Số lượng</th>
              </tr>
            </thead>
            <tbody>
              {history.map((log, idx) => (
                <tr key={log.transactionHash + idx} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: 8, textAlign: "center" }}>{log.blockNumber}</td>
                  <td style={{ padding: 8, fontSize: 13 }}>
                    <span style={{ background: "#e3f2fd", borderRadius: 4, padding: "2px 6px" }}>{log.transactionHash.slice(0, 10)}...{log.transactionHash.slice(-6)}</span>
                  </td>
                  <td style={{ padding: 8, fontSize: 13 }}>
                    <span style={{ background: "#fffde7", borderRadius: 4, padding: "2px 6px" }}>{log.args.from.slice(0, 10)}...{log.args.from.slice(-6)}</span>
                  </td>
                  <td style={{ padding: 8, fontSize: 13 }}>
                    <span style={{ background: "#e8f5e9", borderRadius: 4, padding: "2px 6px" }}>{log.args.to.slice(0, 10)}...{log.args.to.slice(-6)}</span>
                  </td>
                  <td style={{ padding: 8, textAlign: "center", fontWeight: 600 }}>{log.args.tokens.toString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function ApproveTab() {
  const [owner, setOwner] = useState("");
  const [spender, setSpender] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [allowanceResult, setAllowanceResult] = useState("");

  async function handleApprove(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      if (!ethers.isAddress(owner) || !ethers.isAddress(spender)) {
        setError("Địa chỉ owner hoặc spender không hợp lệ!");
        setLoading(false);
        return;
      }
      if (!amount || parseInt(amount) <= 0) {
        setError("Số lượng phải > 0!");
        setLoading(false);
        return;
      }
      
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }
      
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      
      if (signerAddress.toLowerCase() !== owner.toLowerCase()) {
        setError("MetaMask phải sử dụng địa chỉ owner: " + owner);
        setLoading(false);
        return;
      }
      
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, signer);
      const tx = await contract.approve(spender, parseInt(amount));
      await tx.wait();
      
      setSuccess("Approve thành công! Tx: ...");
    } catch (err) {
      setError("Lỗi approve: " + (err.message || err.toString()));
    }
    setLoading(false);
  }

  async function handleCheckAllowance(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAllowanceResult("");
    try {
      if (!ethers.isAddress(owner) || !ethers.isAddress(spender)) {
        setError("Địa chỉ owner hoặc spender không hợp lệ!");
        setLoading(false);
        return;
      }
      const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, provider);
      const allowance = await contract.allowance(owner, spender);
      const balance = await contract.balanceOf(owner);
      setAllowanceResult("Allowance: " + allowance.toString() + " MHT\nBalance của owner: " + balance.toString() + " MHT");
    } catch (err) {
      setError("Lỗi kiểm tra allowance: " + err.message);
    }
    setLoading(false);
  }

  return (
    <>
      <h3 style={{ color: "#1976d2", marginBottom: 12 }}>Approve Token</h3>
      <form onSubmit={handleApprove} style={{ marginBottom: 24 }}>
        <input
          type="text"
          placeholder="Owner address (0x...)"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 12, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />
        <input
          type="text"
          placeholder="Spender address (0x...)"
          value={spender}
          onChange={(e) => setSpender(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 12, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />
        <input
          type="number"
          placeholder="Số lượng token"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 12, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#4caf50", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", width: "100%" }}
        >
          {loading ? "Đang xử lý..." : "Approve (MetaMask)"}
        </button>
      </form>

      <h3 style={{ color: "#1976d2", marginBottom: 12 }}>Kiểm tra Allowance</h3>
      <form onSubmit={handleCheckAllowance}>
        <button
          type="submit"
          disabled={loading}
          style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#ff9800", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", width: "100%" }}
        >
          {loading ? "Đang kiểm tra..." : "Kiểm tra Allowance"}
        </button>
      </form>

      {error && <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginTop: 12 }}>{error}</div>}
      {success && <div style={{ color: "#388e3c", background: "#e8f5e9", borderRadius: 6, padding: 12, marginTop: 12 }}>{success}</div>}
      {allowanceResult && (
        <pre style={{ background: "#f5f5f5", padding: 16, borderRadius: 6, marginTop: 12, whiteSpace: "pre-wrap" }}>
          {allowanceResult}
        </pre>
      )}
    </>
  );
}

function TransferFromTab() {
  const [fromAddress, setFromAddress] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [allowanceInfo, setAllowanceInfo] = useState("");

  const handleTransferFrom = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, signer);

      const spenderAddress = await signer.getAddress();

      // Kiểm tra balance của owner trước
      const ownerBalance = await contract.balanceOf(fromAddress);
      const amountBigInt = BigInt(amount);

      if (ownerBalance < amountBigInt) {
        setError(`Owner không đủ token! Balance: ${ownerBalance.toString()} MHT, Cần: ${amount} MHT`);
        setLoading(false);
        return;
      }

      // Kiểm tra allowance
      const allowance = await contract.allowance(fromAddress, spenderAddress);

      if (allowance < amountBigInt) {
        setError(`Không đủ allowance! Hiện tại: ${allowance.toString()} MHT, Cần: ${amount} MHT`);
        setLoading(false);
        return;
      }

      const tx = await contract.transferFrom(fromAddress, toAddress, amountBigInt);
      setSuccess(`Đang chờ giao dịch... Hash: ${tx.hash}`);
      await tx.wait();
      setSuccess(` TransferFrom thành công! ${amount} MHT từ ${fromAddress} đến ${toAddress}`);
      
      // Cập nhật allowance sau khi chuyển
      const newAllowance = await contract.allowance(fromAddress, spenderAddress);
      setAllowanceInfo(`Allowance còn lại: ${newAllowance.toString()} MHT`);
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckAllowance = async () => {
    setError("");
    setAllowanceInfo("");
    setLoading(true);

    try {
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, signer);

      const spenderAddress = await signer.getAddress();
      const allowance = await contract.allowance(fromAddress, spenderAddress);
      const ownerBalance = await contract.balanceOf(fromAddress);

      setAllowanceInfo(
        `Thông tin:\n` +
        `• Owner: ${fromAddress.slice(0, 6)}...${fromAddress.slice(-4)}\n` +
        `• Spender (bạn): ${spenderAddress.slice(0, 6)}...${spenderAddress.slice(-4)}\n` +
        `• Allowance: ${allowance.toString()} MHT\n` +
        `• Balance của Owner: ${ownerBalance.toString()} MHT`
      );
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}> TransferFrom - Chuyển Token Đã Approve</h2>
      
      <form onSubmit={handleTransferFrom}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>Địa chỉ Owner (From):</label>
        <input
          type="text"
          placeholder="0x..."
          value={fromAddress}
          onChange={(e) => setFromAddress(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>Địa chỉ Recipient (To):</label>
        <input
          type="text"
          placeholder="0x..."
          value={toAddress}
          onChange={(e) => setToAddress(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>Số lượng Token:</label>
        <input
          type="number"
          placeholder="123"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#9c27b0", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", width: "100%", marginBottom: 12 }}
        >
          {loading ? "Đang xử lý..." : "TransferFrom (MetaMask)"}
        </button>

        <button
          type="button"
          onClick={handleCheckAllowance}
          disabled={loading || !fromAddress}
          style={{ padding: "10px 24px", background: loading || !fromAddress ? "#bdbdbd" : "#ff9800", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading || !fromAddress ? "not-allowed" : "pointer", width: "100%" }}
        >
          {loading ? "Đang kiểm tra..." : "Kiểm tra Allowance"}
        </button>
      </form>

      {error && <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginTop: 12 }}>{error}</div>}
      {success && <div style={{ color: "#388e3c", background: "#e8f5e9", borderRadius: 6, padding: 12, marginTop: 12 }}>{success}</div>}
      {allowanceInfo && (
        <div style={{ background: "#f5f5f5", padding: 16, borderRadius: 6, marginTop: 12, whiteSpace: "pre-wrap" }}>
          {allowanceInfo}
        </div>
      )}
    </>
  );
}

function HistoryTab() {
  const [searchAddress, setSearchAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [transferHistory, setTransferHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);

  useEffect(() => {
    loadAllTransfers();
  }, []);

  const loadAllTransfers = async () => {
    setLoading(true);
    setError("");

    try {
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, provider);

      // Query all Transfer events
      const filter = contract.filters.Transfer();
      const events = await contract.queryFilter(filter, 0, "latest");

      // Format events
      const formatted = await Promise.all(events.map(async (event) => {
        const block = await provider.getBlock(event.blockNumber);
        const date = new Date(block.timestamp * 1000);
        
        return {
          from: event.args.from,
          to: event.args.to,
          amount: event.args.tokens.toString(),
          txHash: event.transactionHash,
          blockNumber: event.blockNumber,
          timestamp: date.toLocaleString()
        };
      }));

      formatted.sort((a, b) => b.blockNumber - a.blockNumber);
      setTransferHistory(formatted);
      setFilteredHistory(formatted);

      if (formatted.length === 0) {
        setError("Chưa có giao dịch nào");
      }
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!searchAddress.trim()) {
      setFilteredHistory(transferHistory);
      return;
    }

    const addr = searchAddress.toLowerCase();
    const filtered = transferHistory.filter(item => 
      item.from.toLowerCase().includes(addr) || 
      item.to.toLowerCase().includes(addr)
    );

    setFilteredHistory(filtered);
  };

  const handleClearSearch = () => {
    setSearchAddress("");
    setFilteredHistory(transferHistory);
  };

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}> Lịch sử Transfer</h2>
      
      <form onSubmit={handleSearch} style={{ marginBottom: 24 }}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>
          Tìm kiếm theo địa chỉ (để trống để xem tất cả):
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            placeholder="0x..."
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            style={{ flex: 1, padding: 10, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#2196f3", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer" }}
          >
             Tìm
          </button>
          <button
            type="button"
            onClick={handleClearSearch}
            disabled={loading}
            style={{ padding: "10px 24px", background: "#757575", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer" }}
          >
            ✕
          </button>
        </div>
      </form>

      <button
        onClick={loadAllTransfers}
        disabled={loading}
        style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#4caf50", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", width: "100%", marginBottom: 16 }}
      >
        {loading ? "Đang tải..." : " Làm mới"}
      </button>

      {error && <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginBottom: 16 }}>{error}</div>}

      {filteredHistory.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f5f5f5", borderBottom: "2px solid #e0e0e0" }}>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>From</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>To</th>
                <th style={{ padding: 12, textAlign: "right", fontWeight: 600, color: "#424242" }}>Số lượng</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>Thời gian</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>TX Hash</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #e0e0e0" }}>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>
                    {item.from.slice(0, 6)}...{item.from.slice(-4)}
                  </td>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>
                    {item.to.slice(0, 6)}...{item.to.slice(-4)}
                  </td>
                  <td style={{ padding: 12, textAlign: "right", fontWeight: 600, color: "#1976d2" }}>
                    {item.amount} MHT
                  </td>
                  <td style={{ padding: 12, fontSize: 12, color: "#757575" }}>
                    {item.timestamp}
                  </td>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>
                    <a 
                      href={`https://etherscan.io/tx/${item.txHash}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ color: "#1976d2", textDecoration: "none" }}
                    >
                      {item.txHash.slice(0, 6)}...{item.txHash.slice(-4)}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ marginTop: 12, fontSize: 12, color: "#757575", textAlign: "center" }}>
            Hiển thị: {filteredHistory.length} / {transferHistory.length} giao dịch
          </p>
        </div>
      )}
    </>
  );
}

function BuyTokenTab() {
  const [ethAmount, setEthAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [tokenPrice, setTokenPrice] = useState("");
  const [tokensToReceive, setTokensToReceive] = useState("0");

  useEffect(() => {
    loadTokenPrice();
  }, []);

  useEffect(() => {
    calculateTokens();
  }, [ethAmount, tokenPrice]);

  const loadTokenPrice = async () => {
    try {
      if (!window.ethereum) return;
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, provider);
      const price = await contract.tokenPrice();
      setTokenPrice(price.toString());
    } catch (err) {
      console.error("Error loading token price:", err);
    }
  };

  const calculateTokens = () => {
    if (!ethAmount || !tokenPrice) {
      setTokensToReceive("0");
      return;
    }

    try {
      const ethInWei = ethers.parseEther(ethAmount);
      const priceInWei = BigInt(tokenPrice);
      const tokens = ethInWei / priceInWei;
      setTokensToReceive(tokens.toString());
    } catch (err) {
      setTokensToReceive("0");
    }
  };

  const handleBuyTokens = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, signer);

      const ethInWei = ethers.parseEther(ethAmount);
      
      // Call buyTokens function
      const tx = await contract.buyTokens({ value: ethInWei });
      setSuccess(`Đang chờ giao dịch... Hash: ${tx.hash}`);
      
      await tx.wait();
      setSuccess(` Mua thành công ${tokensToReceive} MHT với ${ethAmount} ETH!`);
      setEthAmount("");
      setTokensToReceive("0");
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const priceInEth = tokenPrice ? ethers.formatEther(tokenPrice) : "...";

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}> Buy MHT Token</h2>
      
      <div style={{ background: "#e3f2fd", borderRadius: 8, padding: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontWeight: 600, color: "#424242" }}>Giá hiện tại:</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#1976d2" }}>
            1 MHT = {priceInEth} ETH
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, color: "#424242" }}> Tỷ giá:</span>
          <span style={{ fontSize: 14, color: "#757575" }}>
            1 ETH = {tokenPrice ? (BigInt("1000000000000000000") / BigInt(tokenPrice)).toString() : "..."} MHT
          </span>
        </div>
      </div>

      <form onSubmit={handleBuyTokens}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>
          Số lượng ETH muốn mua:
        </label>
        <input
          type="number"
          step="0.001"
          min="0"
          placeholder="0.1"
          value={ethAmount}
          onChange={(e) => setEthAmount(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <div style={{ background: "#f5f5f5", borderRadius: 8, padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 600, color: "#424242" }}>Bạn sẽ nhận được:</span>
            <span style={{ fontSize: 24, fontWeight: 700, color: "#4caf50" }}>
              {tokensToReceive} MHT
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !ethAmount || parseFloat(ethAmount) <= 0}
          style={{ 
            padding: "12px 24px", 
            background: loading || !ethAmount || parseFloat(ethAmount) <= 0 ? "#bdbdbd" : "#4caf50", 
            color: "#fff", 
            border: "none", 
            borderRadius: 6, 
            fontWeight: 600, 
            fontSize: 18, 
            cursor: loading || !ethAmount || parseFloat(ethAmount) <= 0 ? "not-allowed" : "pointer", 
            width: "100%" 
          }}
        >
          {loading ? "Đang xử lý..." : "Mua MHT Token"}
        </button>
      </form>

      {error && (
        <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginTop: 16 }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ color: "#388e3c", background: "#e8f5e9", borderRadius: 6, padding: 12, marginTop: 16 }}>
          {success}
        </div>
      )}

      <div style={{ marginTop: 32, padding: 16, background: "#fff3e0", borderRadius: 8 }}>
        <h4 style={{ margin: "0 0 12px 0", color: "#f57c00" }}>Lưu ý:</h4>
        <ul style={{ margin: 0, paddingLeft: 20, color: "#757575", fontSize: 14 }}>
          <li>Token sẽ được chuyển trực tiếp vào ví MetaMask của bạn</li>
          <li>ETH sẽ được gửi đến founder (chủ sở hữu contract)</li>
          <li>Số token có sẵn: Phụ thuộc vào balance của founder</li>
          <li>Giao dịch cần gas fee để thực hiện</li>
        </ul>
      </div>
    </>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("trace");
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    checkIfWalletIsConnected();
  }, []);

  const checkIfWalletIsConnected = async () => {
    try {
      if (!window.ethereum) return;
      
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        await loadBalance(accounts[0]);
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => window.location.reload());
    } catch (error) {
      console.error("Error checking wallet connection:", error);
    }
  };

  const handleAccountsChanged = async (accounts) => {
    if (accounts.length === 0) {
      setAccount("");
      setBalance("");
    } else {
      setAccount(accounts[0]);
      await loadBalance(accounts[0]);
    }
  };

  const loadBalance = async (address) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(TOKEN_ADDRESS, ABI, provider);
      const bal = await contract.balanceOf(address);
      setBalance(bal.toString());
    } catch (error) {
      console.error("Error loading balance:", error);
      setBalance("0");
    }
  };

  const connectWallet = async () => {
    setIsConnecting(true);
    try {
      if (!window.ethereum) {
        alert("Vui lòng cài đặt MetaMask!");
        setIsConnecting(false);
        return;
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);
      await loadBalance(accounts[0]);
    } catch (error) {
      console.error("Error connecting wallet:", error);
      alert("Lỗi khi kết nối ví: " + error.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount("");
    setBalance("");
  };

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "Segoe UI, sans-serif", background: "#fff", borderRadius: 12, boxShadow: "0 2px 16px #eee", padding: 32 }}>
      <h2 style={{ textAlign: "center", color: "#1976d2", marginBottom: 16 }}>
        <span style={{ marginRight: 8 }}>🪙</span>MHT Token Manager
      </h2>

      {/* Wallet Connection Section */}
      <div style={{ background: "#f5f5f5", borderRadius: 8, padding: 16, marginBottom: 24 }}>
        {!account ? (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "#757575", marginBottom: 12, fontSize: 14 }}>
              Kết nối ví MetaMask để sử dụng các tính năng
            </p>
            <button
              onClick={connectWallet}
              disabled={isConnecting}
              style={{ padding: "10px 24px", background: isConnecting ? "#bdbdbd" : "#1976d2", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: isConnecting ? "not-allowed" : "pointer" }}
            >
              {isConnecting ? "Đang kết nối..." : "🦊 Connect MetaMask"}
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: "#757575", marginBottom: 4 }}>Địa chỉ ví:</div>
              <div style={{ fontFamily: "monospace", fontWeight: 600, color: "#424242" }}>
                {account.slice(0, 6)}...{account.slice(-4)}
              </div>
              <div style={{ fontSize: 14, color: "#1976d2", marginTop: 4, fontWeight: 600 }}>
                 {balance} MHT
              </div>
            </div>
            <button
              onClick={disconnectWallet}
              style={{ padding: "8px 16px", background: "#f44336", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 14, cursor: "pointer" }}
            >
              Disconnect
            </button>
          </div>
        )}
      </div>
      
      <div style={{ display: "flex", gap: 12, marginBottom: 24, borderBottom: "2px solid #e0e0e0" }}>
        <button
          onClick={() => setActiveTab("buy")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "buy" ? "3px solid #1976d2" : "none", color: activeTab === "buy" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
        >
           Buy
        </button>
        <button
          onClick={() => setActiveTab("trace")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "trace" ? "3px solid #1976d2" : "none", color: activeTab === "trace" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
        >
           Trace
        </button>
        <button
          onClick={() => setActiveTab("approve")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "approve" ? "3px solid #1976d2" : "none", color: activeTab === "approve" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
        >
           Approve
        </button>
        <button
          onClick={() => setActiveTab("transferFrom")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "transferFrom" ? "3px solid #1976d2" : "none", color: activeTab === "transferFrom" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
        >
          TransferFrom
        </button>
        <button
          onClick={() => setActiveTab("history")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "history" ? "3px solid #1976d2" : "none", color: activeTab === "history" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer" }}
        >
          History
        </button>
      </div>

      {activeTab === "buy" && <BuyTokenTab />}
      {activeTab === "trace" && <TraceTab />}
      {activeTab === "approve" && <ApproveTab />}
      {activeTab === "transferFrom" && <TransferFromTab />}
      {activeTab === "history" && <HistoryTab />}
    </div>
  );
}
