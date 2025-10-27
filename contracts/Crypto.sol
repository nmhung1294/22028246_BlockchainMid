// SPDX-License-Identifier: GPL-3.0
pragma solidity ^0.8.20;

// ----------------------------------------------------------------------------
// EIP-20: ERC-20 Token Standard
// https://eips.ethereum.org/EIPS/eip-20
// -----------------------------------------
interface ERC20Interface {
    function totalSupply() external view returns (uint);
    function balanceOf(address tokenOwner) external view returns (uint balance);
    function transfer(address to, uint tokens) external returns (bool success);
    function allowance(address tokenOwner, address spender) external view returns (uint remaining);
    function approve(address spender, uint tokens) external returns (bool success);
    function transferFrom(address from, address to, uint tokens) external returns (bool success);
    event Transfer(address indexed from, address indexed to, uint tokens);
    event Approval(address indexed tokenOwner, address indexed spender, uint tokens);
}

contract Crypto is ERC20Interface{
    string public name = "Crypto";
    string public symbol = "MHT";
    uint8 public decimals = 0; // use uint8 for ERC-20 compatibility
    uint public override totalSupply;
    uint public tokenPrice = 0.001 ether; // 1 MHT = 0.001 ETH (1 ETH = 1000 MHT), can be overridden in child contracts

    address public founder;
    mapping(address => uint) public balances;
    mapping(address => mapping(address => uint)) allowed;

    event TokensPurchased(address indexed buyer, uint ethAmount, uint tokenAmount);

    constructor(){
        totalSupply = 999_999;
        founder = msg.sender;
        balances[founder] = totalSupply;
    }

    function balanceOf(address tokenOwner) public view override returns (uint balance){
        return balances[tokenOwner];
    }

    function transfer(address to, uint tokens) public virtual override returns(bool success){
        require(balances[msg.sender] >= tokens, "Insufficient balance");
        balances[to] += tokens;
        balances[msg.sender] -= tokens;
        emit Transfer(msg.sender, to, tokens);
        return true;
    }

    function allowance(address tokenOwner, address spender) public view override returns(uint){
        return allowed[tokenOwner][spender];
    }

    function approve(address spender, uint tokens) public override returns (bool success){
        require(balances[msg.sender] >= tokens, "Insufficient balance");
        require(tokens > 0, "Zero not allowed");
        allowed[msg.sender][spender] = tokens;
        emit Approval(msg.sender, spender, tokens);
        return true;
    }

    function transferFrom(address from, address to, uint tokens) public virtual override returns (bool success){
        require(allowed[from][msg.sender] >= tokens, "Allowance too low");
        require(balances[from] >= tokens, "Balance too low");
        balances[from] -= tokens;
        balances[to] += tokens;
        allowed[from][msg.sender] -= tokens;
        emit Transfer(from, to, tokens);
        return true;
    }

    // Buy tokens by sending ETH
    function buyTokens() public payable returns (bool success) {
        require(msg.value > 0, "Send ETH to buy tokens");
        uint tokens = msg.value / tokenPrice;
        require(tokens > 0, "ETH amount too low");
        require(balances[founder] >= tokens, "Not enough tokens available");
        
        balances[founder] -= tokens;
        balances[msg.sender] += tokens;
        
        payable(founder).transfer(msg.value);
        emit Transfer(founder, msg.sender, tokens);
        emit TokensPurchased(msg.sender, msg.value, tokens);
        return true;
    }

    // Receive ETH and automatically buy tokens
    receive() external payable virtual {
        buyTokens();
    }
}

contract CryptoICO is Crypto{
    address public admin;
    address payable public deposit;
    uint public hardCap = 300 ether;
    uint public raisedAmount; // value - wei
    uint public saleStart = block.timestamp;
    uint public saleEnd = block.timestamp + 604800; // one week

    uint public tokenTradeStart = saleEnd + 604800; // transferable a week after saleEnd
    uint public maxInvestment = 5 ether;
    uint public minInvestment = 0.1 ether;

    enum State { beforeStart, running, afterEnd, halted}
    State public icoState;

    constructor(address payable _deposit){
        tokenPrice = 0.0001 ether;  // Override: 1 ETH = 10000 MHT for ICO
        deposit = _deposit;
        admin = msg.sender;
        icoState = State.beforeStart;
    }

    modifier onlyAdmin(){
        require(msg.sender == admin, "Only admin");
        _;
    }

    function halt() public onlyAdmin{
        icoState = State.halted;
    }

    function resume() public onlyAdmin{
        icoState = State.running;
    }

    function changeDepositAddress(address payable newDeposit) public onlyAdmin{
        deposit = newDeposit;
    }

    function getCurrentState() public view returns(State){
        if(icoState == State.halted){
            return State.halted;
        }else if(block.timestamp < saleStart){
            return State.beforeStart;
        }else if(block.timestamp >= saleStart && block.timestamp <= saleEnd){
            return State.running;
        }else{
            return State.afterEnd;
        }
    }

    event Invest(address investor, uint value, uint tokens);

    function invest() payable public returns(bool){
        icoState = getCurrentState();
        require(icoState == State.running, "ICO not running");
        require(msg.value >= minInvestment && msg.value <= maxInvestment, "Out of bounds");
        raisedAmount += msg.value;
        require(raisedAmount <= hardCap, "Hardcap reached");
        uint tokens = msg.value / tokenPrice;
        balances[msg.sender] += tokens;
        balances[founder] -= tokens;
        deposit.transfer(msg.value);
        emit Invest(msg.sender, msg.value, tokens);
        return true;
    }

    receive () payable external override {
        invest();
    }

    function burn() public returns(bool){
        icoState = getCurrentState();
        require(icoState == State.afterEnd, "After end only");
        balances[founder] = 0;
        return true;
    }

    function transfer(address to, uint tokens) public override returns (bool success){
        require(block.timestamp > tokenTradeStart, "Trading locked");
        super.transfer(to, tokens);
        return true;
    }

    function transferFrom(address from, address to, uint tokens) public override returns (bool success){
        require(block.timestamp > tokenTradeStart, "Trading locked");
        Crypto.transferFrom(from, to, tokens);
        return true;
    }
}
