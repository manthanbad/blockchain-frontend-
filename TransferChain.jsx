import { ethers } from 'ethers';

export default function TransferChain({ chain }) {
  if (!chain || chain.length === 0) {
    return null;
  }

  return (
    <details style={{ marginTop: 15, cursor: 'pointer' }}>
      <summary style={{ 
        fontWeight: 'bold', 
        color: '#007bff', 
        padding: 10,
        background: '#f8f9fa',
        borderRadius: 6,
        border: '1px solid #dee2e6'
      }}>
        📜 Transfer Chain History ({chain.length} {chain.length === 1 ? 'entry' : 'entries'})
      </summary>
      <div style={{ marginTop: 12, paddingLeft: 10 }}>
        {chain.map((t, i) => (
          <div 
            key={i} 
            style={{ 
              margin: '12px 0', 
              paddingLeft: 16, 
              paddingTop: 12,
              paddingBottom: 12,
              borderLeft: '4px solid #007bff',
              background: i === 0 ? '#e7f3ff' : '#f8f9fa',
              borderRadius: '0 6px 6px 0'
            }}
          >
            <p style={{ 
              margin: '0 0 8px 0', 
              fontWeight: 'bold', 
              color: '#2c3e50',
              fontSize: 15
            }}>
              {i === 0 ? "🏁 Initial Registration" : `🔄 Transfer #${i}`}
            </p>
            
            <div style={{ fontSize: 14, color: '#495057' }}>
              <p style={{ margin: '4px 0' }}>
                <strong>From:</strong>{" "}
                {t.from === ethers.ZeroAddress ? (
                  <span style={{ 
                    padding: '2px 8px', 
                    background: '#6c757d', 
                    color: 'white', 
                    borderRadius: 3,
                    fontSize: 12
                  }}>
                    Initial Registration
                  </span>
                ) : (
                  <code style={{ background: '#fff', padding: '2px 6px', borderRadius: 3 }}>
                    {`${t.from.slice(0, 10)}...${t.from.slice(-8)}`}
                  </code>
                )}
              </p>
              
              <p style={{ margin: '4px 0' }}>
                <strong>To:</strong>{" "}
                <code style={{ background: '#d4edda', padding: '2px 6px', borderRadius: 3 }}>
                  {`${t.to.slice(0, 10)}...${t.to.slice(-8)}`}
                </code>
              </p>
              
              <p style={{ margin: '4px 0' }}>
                <strong>Approved By:</strong>{" "}
                <code style={{ background: '#cce5ff', padding: '2px 6px', borderRadius: 3 }}>
                  {`${t.approvedBy.slice(0, 10)}...${t.approvedBy.slice(-8)}`}
                </code>
                {" "}
                <span style={{ 
                  padding: '2px 6px', 
                  background: '#17a2b8', 
                  color: 'white', 
                  borderRadius: 3,
                  fontSize: 11
                }}>
                  Official
                </span>
              </p>
              
              <p style={{ margin: '4px 0', fontSize: 13, color: '#6c757d' }}>
                <strong>📅 Timestamp:</strong>{" "}
                {new Date(Number(t.timestamp) * 1000).toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}