import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import LandRegistryABI from '../contract/LandRegistry.json';
import contractAddress from '../contract/contract-address.json';

export default function Login({ setUser }) {
  const [address, setAddress] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      // Validate inputs
      if (!address.trim() || !privateKey.trim()) {
        throw new Error("Please enter both wallet address and private key");
      }

      // Validate address format
      if (!ethers.isAddress(address)) {
        throw new Error("Invalid wallet address format");
      }

      // Validate private key format
      if (!privateKey.startsWith('0x') || privateKey.length !== 66) {
        throw new Error("Invalid private key format (must start with 0x and be 66 characters)");
      }

      // Create wallet from private key
      const wallet = new ethers.Wallet(privateKey);
      
      // Verify that private key matches the provided address
      if (wallet.address.toLowerCase() !== address.toLowerCase()) {
        throw new Error("Private key does not match the provided wallet address!");
      }

      // Connect to local Hardhat node
      const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
      const signer = wallet.connect(provider);
      
      // Create contract instance
      const contract = new ethers.Contract(
        contractAddress.address, 
        LandRegistryABI.abi, 
        signer
      );

      // Check if the account is a government official
      const isOfficial = await contract.governmentOfficials(wallet.address);

      // Set user data and navigate to appropriate dashboard
      setUser({ 
        address: wallet.address, 
        signer, 
        contract, 
        isOfficial 
      });

      // Navigate based on user type
      if (isOfficial) {
        navigate('/official');
      } else {
        navigate('/user');
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  const fillTestAccount = (type) => {
    if (type === 'official') {
      setAddress('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
      setPrivateKey('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');
    } else {
      setAddress('0x70997970C51812dc3A010C7d01b50e0d17dc79C8');
      setPrivateKey('0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d');
    }
    setError('');
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: 40,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{ 
        maxWidth: 500, 
        width: '100%',
        padding: 40, 
        borderRadius: 16, 
        background: '#fff', 
        boxShadow: '0 10px 40px rgba(0,0,0,0.3)' 
      }}>
        <h2 style={{ 
          textAlign: 'center', 
          color: '#2c3e50',
          marginTop: 0,
          marginBottom: 10
        }}>
          🔐 Login to Dashboard
        </h2>
        
        <p style={{ 
          fontSize: 14, 
          color: '#666', 
          textAlign: 'center', 
          marginBottom: 30 
        }}>
          Enter your Hardhat account credentials from{" "}
          <code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: 3 }}>
            npx hardhat node
          </code>
        </p>

        <div style={{ marginBottom: 20 }}>
          <label style={{ 
            display: 'block', 
            marginBottom: 8, 
            fontWeight: 'bold',
            color: '#495057'
          }}>
            Wallet Address
          </label>
          <input
            type="text"
            placeholder="0x..."
            value={address}
            onChange={e => setAddress(e.target.value)}
            onKeyPress={handleKeyPress}
            style={{ 
              width: '100%', 
              padding: 12, 
              border: '2px solid #dee2e6', 
              borderRadius: 8, 
              fontSize: 14,
              boxSizing: 'border-box',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
          />
        </div>

        <div style={{ marginBottom: 25 }}>
          <label style={{ 
            display: 'block', 
            marginBottom: 8, 
            fontWeight: 'bold',
            color: '#495057'
          }}>
            Private Key
          </label>
          <input
            type="password"
            placeholder="0x..."
            value={privateKey}
            onChange={e => setPrivateKey(e.target.value)}
            onKeyPress={handleKeyPress}
            style={{ 
              width: '100%', 
              padding: 12, 
              border: '2px solid #dee2e6', 
              borderRadius: 8, 
              fontSize: 14,
              boxSizing: 'border-box',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
          />
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{ 
            width: '100%', 
            padding: 14, 
            background: loading ? '#ccc' : '#667eea',
            color: 'white', 
            border: 'none', 
            borderRadius: 8, 
            fontSize: 16, 
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background 0.2s'
          }}
          onMouseEnter={(e) => {
            if (!loading) e.target.style.background = '#5568d3';
          }}
          onMouseLeave={(e) => {
            if (!loading) e.target.style.background = '#667eea';
          }}
        >
          {loading ? '⏳ Logging in...' : '🔓 Login'}
        </button>

        {error && (
          <div style={{ 
            marginTop: 20, 
            padding: 12, 
            background: '#f8d7da',
            border: '1px solid #f5c6cb',
            borderRadius: 6,
            color: '#721c24'
          }}>
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        <details style={{ 
          marginTop: 25, 
          fontSize: 13, 
          color: '#555',
          background: '#f8f9fa',
          padding: 15,
          borderRadius: 8,
          border: '1px solid #dee2e6'
        }}>
          <summary style={{ 
            cursor: 'pointer', 
            fontWeight: 'bold',
            marginBottom: 10
          }}>
            📋 Hardhat Test Accounts
          </summary>
          
          <div style={{ marginTop: 15 }}>
            <div style={{ 
              background: '#fff', 
              padding: 12, 
              borderRadius: 6, 
              marginBottom: 10,
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 8
              }}>
                <strong style={{ color: '#667eea' }}>🏛️ Official Account</strong>
                <button
                  onClick={() => fillTestAccount('official')}
                  style={{
                    padding: '4px 12px',
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    fontSize: 11,
                    cursor: 'pointer'
                  }}
                >
                  Use This
                </button>
              </div>
              <p style={{ margin: '4px 0', fontSize: 12 }}>
                <strong>Address:</strong> 
                <code style={{ fontSize: 10, wordBreak: 'break-all' }}>
                  0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
                </code>
              </p>
              <p style={{ margin: '4px 0', fontSize: 12 }}>
                <strong>Private Key:</strong> 
                <code style={{ fontSize: 10, wordBreak: 'break-all' }}>
                  0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
                </code>
              </p>
            </div>

            <div style={{ 
              background: '#fff', 
              padding: 12, 
              borderRadius: 6,
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 8
              }}>
                <strong style={{ color: '#28a745' }}>👤 User Account</strong>
                <button
                  onClick={() => fillTestAccount('user')}
                  style={{
                    padding: '4px 12px',
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    fontSize: 11,
                    cursor: 'pointer'
                  }}
                >
                  Use This
                </button>
              </div>
              <p style={{ margin: '4px 0', fontSize: 12 }}>
                <strong>Address:</strong> 
                <code style={{ fontSize: 10, wordBreak: 'break-all' }}>
                  0x70997970C51812dc3A010C7d01b50e0d17dc79C8
                </code>
              </p>
              <p style={{ margin: '4px 0', fontSize: 12 }}>
                <strong>Private Key:</strong> 
                <code style={{ fontSize: 10, wordBreak: 'break-all' }}>
                  0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
                </code>
              </p>
            </div>
          </div>
        </details>

        <p style={{ 
          marginTop: 20, 
          fontSize: 12, 
          textAlign: 'center', 
          color: '#999' 
        }}>
          Make sure your Hardhat node is running on localhost:8545
        </p>
      </div>
    </div>
  );
}