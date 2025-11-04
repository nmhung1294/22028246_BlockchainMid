import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { NFT_ADDRESS, ABI } from "./config";

function MintTab() {
  const [tokenURI, setTokenURI] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [mintPrice, setMintPrice] = useState("");

  useEffect(() => {
    loadMintPrice();
  }, []);

  const loadMintPrice = async () => {
    try {
      if (!window.ethereum) return;
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(NFT_ADDRESS, ABI, provider);
      const price = await contract.mintPrice();
      setMintPrice(ethers.formatEther(price));
    } catch (err) {
      console.error("Error loading mint price:", err);
    }
  };

  const handleMint = async (e) => {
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

      if (!tokenURI.trim()) {
        setError("Vui lòng nhập Token URI!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(NFT_ADDRESS, ABI, signer);

      const price = await contract.mintPrice();
      const tx = await contract.mintNFT(await signer.getAddress(), tokenURI, { value: price });
      
      setSuccess(`Đang chờ giao dịch... Hash: ${tx.hash}`);
      const receipt = await tx.wait();

      // Lấy tokenId từ event
      const event = receipt.logs.find(log => {
        try {
          return contract.interface.parseLog(log)?.name === 'NFTMinted';
        } catch {
          return false;
        }
      });

      if (event) {
        const parsedEvent = contract.interface.parseLog(event);
        const tokenId = parsedEvent.args.tokenId;
        setSuccess(`✓ Mint thành công NFT #${tokenId.toString()}!`);
      } else {
        setSuccess("✓ Mint thành công NFT!");
      }

      setTokenURI("");
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}>Mint NFT</h2>
      
      <div style={{ background: "#e3f2fd", borderRadius: 8, padding: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, color: "#424242" }}>Giá Mint:</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#1976d2" }}>
            {mintPrice || "..."} ETH
          </span>
        </div>
      </div>

      <form onSubmit={handleMint}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>
          Token URI (Metadata):
        </label>
        <input
          type="text"
          placeholder="ipfs://QmExample... hoặc https://..."
          value={tokenURI}
          onChange={(e) => setTokenURI(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <button
          type="submit"
          disabled={loading || !tokenURI.trim()}
          style={{ 
            padding: "12px 24px", 
            background: loading || !tokenURI.trim() ? "#bdbdbd" : "#4caf50", 
            color: "#fff", 
            border: "none", 
            borderRadius: 6, 
            fontWeight: 600, 
            fontSize: 18, 
            cursor: loading || !tokenURI.trim() ? "not-allowed" : "pointer", 
            width: "100%" 
          }}
        >
          {loading ? "Đang Mint..." : "Mint NFT"}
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
          <li>Token URI là link đến metadata của NFT (JSON)</li>
          <li>Có thể dùng IPFS hoặc URL thông thường</li>
          <li>Phí mint: {mintPrice || "..."} ETH + gas fee</li>
          <li>NFT sẽ được chuyển ngay vào ví của bạn</li>
        </ul>
      </div>
    </>
  );
}

function MyNFTsTab({ account }) {
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (account) {
      loadMyNFTs();
    }
  }, [account]);

  const loadMyNFTs = async () => {
    setLoading(true);
    setError("");

    try {
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(NFT_ADDRESS, ABI, provider);

      const tokenIds = await contract.tokensOfOwner(account);
      
      const nftData = await Promise.all(
        tokenIds.map(async (tokenId) => {
          try {
            const tokenURI = await contract.tokenURI(tokenId);
            const owner = await contract.ownerOf(tokenId);
            return {
              tokenId: tokenId.toString(),
              tokenURI,
              owner
            };
          } catch (err) {
            return {
              tokenId: tokenId.toString(),
              tokenURI: "Error loading URI",
              owner: account
            };
          }
        })
      );

      setNfts(nftData);

      if (nftData.length === 0) {
        setError("Bạn chưa có NFT nào");
      }
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return (
      <div style={{ textAlign: "center", padding: 32, color: "#757575" }}>
        Vui lòng kết nối ví để xem NFT của bạn
      </div>
    );
  }

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}>NFT của tôi</h2>
      
      <button
        onClick={loadMyNFTs}
        disabled={loading}
        style={{ 
          padding: "10px 24px", 
          background: loading ? "#bdbdbd" : "#2196f3", 
          color: "#fff", 
          border: "none", 
          borderRadius: 6, 
          fontWeight: 600, 
          fontSize: 16, 
          cursor: loading ? "not-allowed" : "pointer", 
          width: "100%", 
          marginBottom: 16 
        }}
      >
        {loading ? "Đang tải..." : "🔄 Làm mới"}
      </button>

      {error && !loading && (
        <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {nfts.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {nfts.map((nft) => (
            <div
              key={nft.tokenId}
              style={{
                background: "#f5f5f5",
                borderRadius: 8,
                padding: 16,
                border: "2px solid #e0e0e0"
              }}
            >
              <div style={{ 
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", 
                height: 150, 
                borderRadius: 6, 
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 48
              }}>
                NFT
              </div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: "#424242" }}>
                NFT #{nft.tokenId}
              </div>
              <div style={{ fontSize: 12, color: "#757575", wordBreak: "break-all", marginBottom: 8 }}>
                {nft.tokenURI.length > 40 ? nft.tokenURI.slice(0, 40) + "..." : nft.tokenURI}
              </div>
            </div>
          ))}
        </div>
      )}

      {nfts.length > 0 && (
        <div style={{ marginTop: 16, textAlign: "center", color: "#757575", fontSize: 14 }}>
          Tổng số: {nfts.length} NFT
        </div>
      )}
    </>
  );
}

function TransferTab() {
  const [tokenId, setTokenId] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleTransfer = async (e) => {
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

      if (!ethers.isAddress(toAddress)) {
        setError("Địa chỉ người nhận không hợp lệ!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      const contract = new ethers.Contract(NFT_ADDRESS, ABI, signer);

      // Kiểm tra ownership
      const owner = await contract.ownerOf(tokenId);
      if (owner.toLowerCase() !== signerAddress.toLowerCase()) {
        setError(`Bạn không sở hữu NFT #${tokenId}. Owner: ${owner}`);
        setLoading(false);
        return;
      }

      // Transfer NFT
      const tx = await contract.transferNFT(signerAddress, toAddress, tokenId);
      setSuccess(`Đang chờ giao dịch... Hash: ${tx.hash}`);
      
      await tx.wait();
      setSuccess(`✓ Transfer thành công NFT #${tokenId} đến ${toAddress.slice(0, 6)}...${toAddress.slice(-4)}!`);
      
      setTokenId("");
      setToAddress("");
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}>Transfer NFT</h2>
      
      <form onSubmit={handleTransfer}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>
          Token ID:
        </label>
        <input
          type="number"
          placeholder="1"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>
          Địa chỉ người nhận:
        </label>
        <input
          type="text"
          placeholder="0x..."
          value={toAddress}
          onChange={(e) => setToAddress(e.target.value)}
          required
          style={{ width: "100%", padding: 10, marginBottom: 16, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
        />

        <button
          type="submit"
          disabled={loading || !tokenId || !toAddress}
          style={{ 
            padding: "12px 24px", 
            background: loading || !tokenId || !toAddress ? "#bdbdbd" : "#9c27b0", 
            color: "#fff", 
            border: "none", 
            borderRadius: 6, 
            fontWeight: 600, 
            fontSize: 18, 
            cursor: loading || !tokenId || !toAddress ? "not-allowed" : "pointer", 
            width: "100%" 
          }}
        >
          {loading ? "Đang chuyển..." : "Transfer NFT"}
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
        <h4 style={{ margin: "0 0 12px 0", color: "#f57c00" }}>Cảnh báo:</h4>
        <ul style={{ margin: 0, paddingLeft: 20, color: "#757575", fontSize: 14 }}>
          <li>Bạn chỉ có thể transfer NFT mà bạn sở hữu</li>
          <li>Kiểm tra kỹ địa chỉ người nhận trước khi transfer</li>
          <li>Giao dịch không thể hoàn tác</li>
          <li>Cần trả gas fee cho giao dịch</li>
        </ul>
      </div>
    </>
  );
}

function HistoryTab() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchAddress, setSearchAddress] = useState("");
  const [filteredHistory, setFilteredHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    setError("");

    try {
      if (!window.ethereum) {
        setError("Vui lòng cài đặt MetaMask!");
        setLoading(false);
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(NFT_ADDRESS, ABI, provider);

      // Query Transfer events
      const filter = contract.filters.Transfer();
      const events = await contract.queryFilter(filter, 0, "latest");

      // Format events
      const formatted = await Promise.all(events.map(async (event) => {
        const block = await provider.getBlock(event.blockNumber);
        const date = new Date(block.timestamp * 1000);
        
        return {
          from: event.args.from,
          to: event.args.to,
          tokenId: event.args.tokenId.toString(),
          txHash: event.transactionHash,
          blockNumber: event.blockNumber,
          timestamp: date.toLocaleString()
        };
      }));

      formatted.sort((a, b) => b.blockNumber - a.blockNumber);
      setHistory(formatted);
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
      setFilteredHistory(history);
      return;
    }

    const addr = searchAddress.toLowerCase();
    const filtered = history.filter(item => 
      item.from.toLowerCase().includes(addr) || 
      item.to.toLowerCase().includes(addr) ||
      item.tokenId === searchAddress
    );

    setFilteredHistory(filtered);
  };

  const handleClearSearch = () => {
    setSearchAddress("");
    setFilteredHistory(history);
  };

  return (
    <>
      <h2 style={{ color: "#1976d2", marginBottom: 24 }}>Lịch sử Transfer</h2>
      
      <form onSubmit={handleSearch} style={{ marginBottom: 24 }}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 8, color: "#424242" }}>
          Tìm kiếm (địa chỉ hoặc Token ID):
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            placeholder="0x... hoặc Token ID"
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            style={{ flex: 1, padding: 10, border: "1px solid #bdbdbd", borderRadius: 6, fontSize: 16 }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#2196f3", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer" }}
          >
            🔍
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
        onClick={loadHistory}
        disabled={loading}
        style={{ padding: "10px 24px", background: loading ? "#bdbdbd" : "#4caf50", color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", width: "100%", marginBottom: 16 }}
      >
        {loading ? "Đang tải..." : "🔄 Làm mới"}
      </button>

      {error && !loading && (
        <div style={{ color: "#d32f2f", background: "#ffebee", borderRadius: 6, padding: 12, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {filteredHistory.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f5f5f5", borderBottom: "2px solid #e0e0e0" }}>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>Token ID</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>From</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>To</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>Thời gian</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, color: "#424242" }}>TX Hash</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #e0e0e0" }}>
                  <td style={{ padding: 12, fontWeight: 600, color: "#1976d2" }}>
                    #{item.tokenId}
                  </td>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>
                    {item.from.slice(0, 6)}...{item.from.slice(-4)}
                  </td>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>
                    {item.to.slice(0, 6)}...{item.to.slice(-4)}
                  </td>
                  <td style={{ padding: 12, fontSize: 12, color: "#757575" }}>
                    {item.timestamp}
                  </td>
                  <td style={{ padding: 12, fontFamily: "monospace", fontSize: 12 }}>
                    {item.txHash.slice(0, 6)}...{item.txHash.slice(-4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ marginTop: 12, fontSize: 12, color: "#757575", textAlign: "center" }}>
            Hiển thị: {filteredHistory.length} / {history.length} giao dịch
          </p>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("mint");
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
      const contract = new ethers.Contract(NFT_ADDRESS, ABI, provider);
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
    <div style={{ maxWidth: 800, margin: "40px auto", fontFamily: "Segoe UI, sans-serif", background: "#fff", borderRadius: 12, boxShadow: "0 2px 16px #eee", padding: 32 }}>
      <h1 style={{ textAlign: "center", color: "#1976d2", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <span>CryptoNFT Manager</span>
      </h1>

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
              {isConnecting ? "Đang kết nối..." : "Connect MetaMask"}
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
                {balance} NFTs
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
      
      <div style={{ display: "flex", gap: 12, marginBottom: 24, borderBottom: "2px solid #e0e0e0", overflowX: "auto" }}>
        <button
          onClick={() => setActiveTab("mint")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "mint" ? "3px solid #1976d2" : "none", color: activeTab === "mint" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          Mint
        </button>
        <button
          onClick={() => setActiveTab("mynfts")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "mynfts" ? "3px solid #1976d2" : "none", color: activeTab === "mynfts" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          My NFTs
        </button>
        <button
          onClick={() => setActiveTab("transfer")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "transfer" ? "3px solid #1976d2" : "none", color: activeTab === "transfer" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          Transfer
        </button>
        <button
          onClick={() => setActiveTab("history")}
          style={{ flex: 1, padding: "12px 0", background: "transparent", border: "none", borderBottom: activeTab === "history" ? "3px solid #1976d2" : "none", color: activeTab === "history" ? "#1976d2" : "#757575", fontWeight: 600, fontSize: 16, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          History
        </button>
      </div>

      {activeTab === "mint" && <MintTab />}
      {activeTab === "mynfts" && <MyNFTsTab account={account} />}
      {activeTab === "transfer" && <TransferTab />}
      {activeTab === "history" && <HistoryTab />}
    </div>
  );
}
