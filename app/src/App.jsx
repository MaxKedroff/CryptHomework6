import { useState } from 'react';
import './App.css';
import { ethers } from 'ethers';

const provider = new ethers.providers.Web3Provider(window.ethereum);

const ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function transfer(address to, uint amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint amount)"
];

const CONTRACT_ADDRESS = "0x5fbdb2315678afecb367f032d93f642f64180aa3";

function App() {
  const [account, setAccount] = useState('');
  const [tokens, setTokens] = useState('0');
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);

  async function updateAccount() {
    try {
      setLoading(true);
      
      const accounts = await provider.send('eth_requestAccounts', []);
      console.log("Available accounts: ", accounts);
      const currentAccount = accounts[0];
      setAccount(currentAccount);
      
      const currentSigner = provider.getSigner();
      setSigner(currentSigner);
      console.log("Signer: ", currentSigner);
      
      const currentContract = new ethers.Contract(CONTRACT_ADDRESS, ABI, currentSigner);
      setContract(currentContract);
      console.log("Contract: ", currentContract);
      
      if (currentContract) {
        const balance = await currentContract.balanceOf(currentAccount);
        console.log("Tokens: ", balance.toString());
        setTokens(balance.toString());
      }
    } catch (error) {
      console.error("Ошибка при обновлении баланса:", error);
      alert("Ошибка при подключении к кошельку. Убедитесь, что MetaMask установлен и разблокирован.");
    } finally {
      setLoading(false);
    }
  }

  async function transferToken() {
    try {
      setLoading(true);
      
      const address = document.getElementById("address").value;
      const amount = document.getElementById("amount").value;
      
      if (!address || !amount) {
        alert("Пожалуйста, заполните оба поля: адрес получателя и сумму");
        return;
      }
      
      if (!contract || !signer) {
        alert("Сначала подключите кошелек через кнопку 'Update Balance'");
        return;
      }
      
      console.log("Signer: ", signer);
      console.log("Contract: ", contract);
      console.log("Sending to:", address);
      console.log("Amount:", amount);
      
      const trx = await contract.connect(signer).transfer(address, amount);
      console.log("Transaction: ", trx);
      
      await trx.wait();
      console.log("Transaction confirmed!");
      
      await updateAccount();
      
      document.getElementById("address").value = "";
      document.getElementById("amount").value = "";
      
      alert("Транзакция успешно выполнена!");
    } catch (error) {
      console.error("Ошибка при переводе:", error);
      alert("Ошибка при переводе токенов: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Token Vending Machine</h1>
      <h3>Current account: {account || "Not connected"} has {tokens} Tokens</h3>
      
      <button onClick={updateAccount} disabled={loading}>
        {loading ? "Loading..." : "Update Balance"}
      </button>
      
      <div>
        <label>
          Send to: 
          <input type="text" id="address" placeholder="0x..." disabled={loading} />
        </label>
        
        <label>
          Amount:
          <input type="text" id="amount" placeholder="100" disabled={loading} />
        </label>
        
        <button onClick={transferToken} disabled={loading}>
          {loading ? "Processing..." : "Transfer"}
        </button>
      </div>
    </>
  );
}

export default App;