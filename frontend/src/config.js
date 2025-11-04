import deployments from '../../deployments/localhost.json';

export const NFT_ADDRESS = deployments.CryptoNFT;
export const ABI = [
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event NFTMinted(address indexed minter, uint256 indexed tokenId, string tokenURI)",
  "event NFTTransferred(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event MintPriceUpdated(uint256 newPrice)",
  "function mintNFT(address to, string memory uri) payable returns (uint256)",
  "function mintNFTFree(address to, string memory uri) returns (uint256)",
  "function transferNFT(address from, address to, uint256 tokenId)",
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string memory)",
  "function tokensOfOwner(address owner) view returns (uint256[] memory)",
  "function totalSupply() view returns (uint256)",
  "function mintPrice() view returns (uint256)",
  "function maxSupply() view returns (uint256)",
  "function name() view returns (string memory)",
  "function symbol() view returns (string memory)",
  "function approve(address to, uint256 tokenId)",
  "function getApproved(uint256 tokenId) view returns (address)",
  "function setApprovalForAll(address operator, bool approved)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
  "function safeTransferFrom(address from, address to, uint256 tokenId)"
];
