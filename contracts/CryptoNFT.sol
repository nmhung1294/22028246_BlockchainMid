// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CryptoNFT
 * @dev Triển khai ERC-721 NFT với các chức năng mint và transfer
 */
contract CryptoNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    // Mapping từ tokenId đến metadata
    mapping(uint256 => string) private _tokenMetadata;
    
    // Giá mint cho mỗi NFT (0.01 ETH)
    uint256 public mintPrice = 0.01 ether;
    
    // Số lượng NFT tối đa
    uint256 public maxSupply = 10000;
    
    // Events
    event NFTMinted(address indexed minter, uint256 indexed tokenId, string tokenURI);
    event NFTTransferred(address indexed from, address indexed to, uint256 indexed tokenId);
    event MintPriceUpdated(uint256 newPrice);

    constructor() ERC721("CryptoNFT", "CNFT") Ownable(msg.sender) {
        // Token ID bắt đầu từ 1
        _tokenIdCounter = 1;
    }

    /**
     * @dev Mint NFT mới với URI được cung cấp
     * @param to Địa chỉ người nhận NFT
     * @param uri URI chứa metadata của NFT
     */
    function mintNFT(address to, string memory uri) public payable returns (uint256) {
        require(_tokenIdCounter <= maxSupply, "Max supply reached");
        require(msg.value >= mintPrice, "Insufficient payment");
        require(bytes(uri).length > 0, "Token URI cannot be empty");

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        _tokenMetadata[tokenId] = uri;

        emit NFTMinted(to, tokenId, uri);

        // Refund nếu gửi quá nhiều ETH
        if (msg.value > mintPrice) {
            payable(msg.sender).transfer(msg.value - mintPrice);
        }

        return tokenId;
    }

    /**
     * @dev Mint NFT miễn phí (chỉ dành cho owner)
     */
    function mintNFTFree(address to, string memory uri) public onlyOwner returns (uint256) {
        require(_tokenIdCounter <= maxSupply, "Max supply reached");
        require(bytes(uri).length > 0, "Token URI cannot be empty");

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        _tokenMetadata[tokenId] = uri;

        emit NFTMinted(to, tokenId, uri);
        return tokenId;
    }

    /**
     * @dev Transfer NFT giữa các ví
     */
    function transferNFT(address from, address to, uint256 tokenId) public {
        require(ownerOf(tokenId) == from, "From address is not owner");
        require(msg.sender == from || getApproved(tokenId) == msg.sender || isApprovedForAll(from, msg.sender), "Not authorized to transfer");
        safeTransferFrom(from, to, tokenId);
        emit NFTTransferred(from, to, tokenId);
    }

    /**
     * @dev Cập nhật giá mint (chỉ owner)
     */
    function setMintPrice(uint256 newPrice) public onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }

    /**
     * @dev Rút ETH từ contract (chỉ owner)
     */
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        payable(owner()).transfer(balance);
    }

    /**
     * @dev Lấy tổng số NFT đã mint
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter - 1;
    }

    /**
     * @dev Lấy danh sách tokenId của một địa chỉ
     */
    function tokensOfOwner(address owner) public view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);
        uint256 currentIndex = 0;
        
        for (uint256 i = 1; i < _tokenIdCounter; i++) {
            if (_ownerOf(i) == owner) {
                tokenIds[currentIndex] = i;
                currentIndex++;
            }
        }
        
        return tokenIds;
    }

    /**
     * @dev Lấy metadata của token
     */
    function getTokenMetadata(uint256 tokenId) public view returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return _tokenMetadata[tokenId];
    }

    // Required overrides
    function tokenURI(uint256 tokenId) 
        public 
        view 
        override(ERC721, ERC721URIStorage) 
        returns (string memory) 
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
