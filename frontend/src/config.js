import deployments from '../../deployments/localhost.json';

export const TOKEN_ADDRESS = deployments.Crypto;
export const ABI = [
  "event Transfer(address indexed from, address indexed to, uint tokens)",
  "event Approval(address indexed tokenOwner, address indexed spender, uint tokens)",
  "event TokensPurchased(address indexed buyer, uint ethAmount, uint tokenAmount)",
  "function approve(address spender, uint tokens) returns (bool)",
  "function allowance(address tokenOwner, address spender) view returns (uint)",
  "function balanceOf(address tokenOwner) view returns (uint)",
  "function transferFrom(address from, address to, uint tokens) returns (bool)",
  "function buyTokens() payable returns (bool)",
  "function tokenPrice() view returns (uint)"
];
