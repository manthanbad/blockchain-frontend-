import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div style={{ 
      padding: 40, 
      textAlign: 'center', 
      fontFamily: 'Arial, sans-serif', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      color: 'white'
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: 48, 
          marginBottom: 20, 
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
          fontWeight: 'bold'
        }}>
          🏛️ Blockchain Land Registry System
        </h1>
        
        <p style={{ 
          fontSize: 20, 
          maxWidth: 800, 
          margin: '0 auto 40px',
          lineHeight: 1.6,
          textShadow: '1px 1px 2px rgba(0,0,0,0.2)'
        }}>
          A secure, transparent, and immutable land ownership system powered by Ethereum blockchain. 
          Register documents, verify authenticity, and transfer ownership with full audit trail.
        </p>

        <div style={{ 
          background: 'white', 
          borderRadius: 16, 
          padding: 40,
          marginBottom: 40,
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          color: '#2c3e50'
        }}>
          <h2 style={{ marginTop: 0, color: '#667eea' }}>🎯 Key Features</h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 30,
            marginTop: 30
          }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📄</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Document Registration</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Upload PDF documents and automatically generate cryptographic hashes for secure registration
              </p>
            </div>

            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>✓</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Official Verification</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Government officials verify and approve all land documents ensuring authenticity
              </p>
            </div>

            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🔄</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Secure Transfers</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Request ownership transfers with official approval workflow and buyer verification
              </p>
            </div>

            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📜</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Complete History</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Full transfer chain history with timestamps and official approvals for transparency
              </p>
            </div>

            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🔐</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Blockchain Security</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Immutable records on Ethereum blockchain ensuring data integrity and tamper-proof storage
              </p>
            </div>

            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>👁️</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#667eea' }}>Privacy Control</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Privacy-preserving views where users only see documents relevant to their ownership
              </p>
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: 12, 
          padding: 30,
          marginBottom: 40,
          backdropFilter: 'blur(10px)'
        }}>
          <h3 style={{ marginTop: 0 }}>🚀 How It Works</h3>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-around', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20
          }}>
            <div style={{ flex: '1 1 200px', minWidth: 200 }}>
              <div style={{ fontSize: 50, marginBottom: 10 }}>1️⃣</div>
              <p style={{ fontSize: 16, margin: 0 }}>Official registers land document with owner details</p>
            </div>
            <div style={{ fontSize: 30 }}>→</div>
            <div style={{ flex: '1 1 200px', minWidth: 200 }}>
              <div style={{ fontSize: 50, marginBottom: 10 }}>2️⃣</div>
              <p style={{ fontSize: 16, margin: 0 }}>Document verification by authorized officials</p>
            </div>
            <div style={{ fontSize: 30 }}>→</div>
            <div style={{ flex: '1 1 200px', minWidth: 200 }}>
              <div style={{ fontSize: 50, marginBottom: 10 }}>3️⃣</div>
              <p style={{ fontSize: 16, margin: 0 }}>Owner requests transfer to new buyer</p>
            </div>
            <div style={{ fontSize: 30 }}>→</div>
            <div style={{ flex: '1 1 200px', minWidth: 200 }}>
              <div style={{ fontSize: 50, marginBottom: 10 }}>4️⃣</div>
              <p style={{ fontSize: 16, margin: 0 }}>Official approves and ownership transfers</p>
            </div>
          </div>
        </div>

        <Link to="/login" style={{ textDecoration: 'none' }}>
          <button style={{
            padding: '16px 48px',
            fontSize: 20,
            fontWeight: 'bold',
            background: 'white',
            color: '#667eea',
            border: 'none',
            borderRadius: 50,
            cursor: 'pointer',
            boxShadow: '0 6px 20px rgba(0,0,0,0.3)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            ':hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 25px rgba(0,0,0,0.4)'
            }
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
          }}>
            🔐 Login to Dashboard
          </button>
        </Link>

        <p style={{ marginTop: 30, fontSize: 14, opacity: 0.9 }}>
          Powered by Ethereum Smart Contracts & Hardhat Development Environment
        </p>
      </div>
    </div>
  );
}