import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import TransferChain from '../components/TransferChain';

export default function UserDashboard({ user }) {
  const [docs, setDocs] = useState([]);
  const [buyerAddress, setBuyerAddress] = useState({});
  const [showTransferForm, setShowTransferForm] = useState({});

  const loadDocs = React.useCallback(async () => {
    if (!user?.contract || !user?.address) return;

    try {
      const count = await user.contract.docCount();
      const list = [];

      for (let i = 1; i <= count; i++) {
        const doc = await user.contract.getDocument(i);
        const chain = await user.contract.getTransferChain(i);

        // Parse Solidity tuple structure
        const parsedDoc = {
          docHash: doc[0],
          currentOwner: doc[1],
          registeredBy: doc[2],
          verifiedBy: doc[3],
          approvedBy: doc[4],
          isVerified: doc[5],
          transferRequested: doc[6],
          pendingBuyer: doc[7],
          transferRejected: doc[8],
          timestamp: doc[9]
        };

        let shouldShow = false;
        let visibleChain = [];
        let isCurrentOwner = false;
        let isPendingBuyer = false;
        let wasPreviousOwner = false;

        // Check if user is current owner
        if (parsedDoc.currentOwner.toLowerCase() === user.address.toLowerCase()) {
          shouldShow = true;
          isCurrentOwner = true;
          visibleChain = chain;
        }
        // Check if user is pending buyer
        else if (parsedDoc.transferRequested && 
                 parsedDoc.pendingBuyer.toLowerCase() === user.address.toLowerCase()) {
          shouldShow = true;
          isPendingBuyer = true;
          visibleChain = [chain[chain.length - 1]];
        }
        // Check if user was a previous owner
        else {
          for (let j = 0; j < chain.length; j++) {
            const t = chain[j];
            if (t.from.toLowerCase() === user.address.toLowerCase()) {
              shouldShow = true;
              wasPreviousOwner = true;
              // Show chain only up to when they transferred it
              visibleChain = chain.slice(0, j + 1);
              break;
            }
          }
        }

        if (shouldShow) {
          list.push({ 
            id: i, 
            ...parsedDoc, 
            chain: visibleChain,
            isCurrentOwner,
            isPendingBuyer,
            wasPreviousOwner
          });
        }
      }

      console.log("Loaded docs for user:", list);
      setDocs(list);
    } catch (err) {
      console.error("Error loading documents:", err);
    }
  }, [user?.contract, user?.address]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const toggleTransferForm = (docId) => {
    setShowTransferForm(prev => ({
      ...prev,
      [docId]: !prev[docId]
    }));
    // Clear buyer address when closing form
    if (showTransferForm[docId]) {
      setBuyerAddress(prev => ({
        ...prev,
        [docId]: ''
      }));
    }
  };

  const handleBuyerAddressChange = (docId, value) => {
    setBuyerAddress(prev => ({
      ...prev,
      [docId]: value
    }));
  };

  const requestTransfer = async (docId) => {
    const to = buyerAddress[docId]?.trim();
    
    if (!to) {
      alert("Please enter buyer wallet address");
      return;
    }

    if (!ethers.isAddress(to)) {
      alert("Invalid wallet address format");
      return;
    }

    if (to.toLowerCase() === user.address.toLowerCase()) {
      alert("Cannot transfer to yourself");
      return;
    }

    try {
      const tx = await user.contract.requestTransfer(docId, to);
      await tx.wait();
      alert("Transfer request sent successfully!");
      setBuyerAddress(prev => ({ ...prev, [docId]: '' }));
      setShowTransferForm(prev => ({ ...prev, [docId]: false }));
      loadDocs();
    } catch (err) {
      console.error("Transfer request failed:", err);
      alert("Transaction failed: " + (err.reason || err.message));
    }
  };

  const cancelTransfer = async (docId) => {
    if (!window.confirm("Are you sure you want to cancel this transfer request?")) {
      return;
    }
    try {
      const tx = await user.contract.cancelTransferRequest(docId);
      await tx.wait();
      alert("Transfer request cancelled!");
      loadDocs();
    } catch (err) {
      console.error("Cancel failed:", err);
      alert("Cancellation failed: " + (err.reason || err.message));
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ background: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: 0, color: '#2c3e50' }}>👤 User Dashboard</h2>
        <p style={{ margin: '10px 0 0 0', color: '#666' }}>
          Logged in as:{" "}
          <code style={{ background: '#f0f0f0', padding: '2px 8px', borderRadius: 4 }}>
            {user.address.slice(0, 10)}...{user.address.slice(-8)}
          </code>
        </p>
      </div>

      <h3 style={{ color: '#2c3e50' }}>🏠 Your Properties</h3>

      {docs.length === 0 ? (
        <div style={{ 
          padding: 40, 
          textAlign: 'center', 
          background: '#f8f9fa', 
          borderRadius: 10,
          color: '#999'
        }}>
          <p style={{ fontSize: 18, margin: 0 }}>No documents found.</p>
          <p style={{ fontSize: 14, marginTop: 10 }}>
            Documents registered to your address will appear here.
          </p>
        </div>
      ) : (
        docs.map((d) => (
          <div
            key={d.id}
            style={{
              border: d.isCurrentOwner ? '2px solid #28a745' : '1px solid #ddd',
              borderRadius: 8,
              padding: 20,
              margin: '15px 0',
              background: '#fff',
              boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
            }}
          >
            {/* Document Header */}
            <div style={{ marginBottom: 15, paddingBottom: 15, borderBottom: '2px solid #f0f0f0' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>
                📄 Document ID: {d.id}
                {d.isCurrentOwner && (
                  <span style={{ 
                    marginLeft: 10, 
                    padding: '4px 8px', 
                    background: '#28a745', 
                    color: 'white', 
                    borderRadius: 4, 
                    fontSize: 12,
                    fontWeight: 'normal'
                  }}>
                    Current Owner
                  </span>
                )}
                {d.wasPreviousOwner && !d.isCurrentOwner && (
                  <span style={{ 
                    marginLeft: 10, 
                    padding: '4px 8px', 
                    background: '#6c757d', 
                    color: 'white', 
                    borderRadius: 4, 
                    fontSize: 12,
                    fontWeight: 'normal'
                  }}>
                    Previous Owner
                  </span>
                )}
                {d.isPendingBuyer && (
                  <span style={{ 
                    marginLeft: 10, 
                    padding: '4px 8px', 
                    background: '#ffc107', 
                    color: 'black', 
                    borderRadius: 4, 
                    fontSize: 12,
                    fontWeight: 'normal'
                  }}>
                    Pending Buyer
                  </span>
                )}
              </h4>
              <p style={{ margin: '5px 0', fontSize: 14 }}>
                <strong>Document Hash:</strong>{" "}
                <code style={{ fontSize: 12, background: '#f8f9fa', padding: '2px 6px', borderRadius: 3 }}>
                  {d.docHash ? d.docHash.slice(0, 20) + "..." + d.docHash.slice(-20) : "N/A"}
                </code>
              </p>
            </div>

            {/* Ownership Details */}
            <div style={{ marginBottom: 15 }}>
              <h5 style={{ margin: '0 0 10px 0', color: '#495057' }}>👤 Ownership Information</h5>
              <p style={{ margin: '5px 0', fontSize: 14 }}>
                <strong>Current Owner:</strong>{" "}
                <code style={{ 
                  background: d.isCurrentOwner ? '#d4edda' : '#e7f3ff', 
                  padding: '2px 6px', 
                  borderRadius: 3 
                }}>
                  {d.currentOwner ? d.currentOwner.slice(0, 10) + "..." + d.currentOwner.slice(-8) : "N/A"}
                </code>
                {d.isCurrentOwner && (
                  <span style={{ color: 'green', marginLeft: 8 }}>✓ You</span>
                )}
              </p>
              <p style={{ margin: '5px 0', fontSize: 14 }}>
                <strong>Registered By:</strong>{" "}
                <code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: 3 }}>
                  {d.registeredBy ? d.registeredBy.slice(0, 10) + "..." + d.registeredBy.slice(-8) : "N/A"}
                </code>
              </p>
            </div>

            {/* Verification Status */}
            <div style={{ marginBottom: 15 }}>
              <h5 style={{ margin: '0 0 10px 0', color: '#495057' }}>✓ Verification Status</h5>
              <p style={{ margin: '5px 0', fontSize: 14 }}>
                <strong>Verified:</strong>{" "}
                {d.isVerified ? (
                  <span style={{ color: 'green', fontWeight: 'bold' }}>✅ Yes</span>
                ) : (
                  <span style={{ color: 'red', fontWeight: 'bold' }}>❌ Not Verified</span>
                )}
              </p>
              {d.isVerified && d.verifiedBy && d.verifiedBy !== ethers.ZeroAddress && (
                <p style={{ margin: '5px 0', fontSize: 14 }}>
                  <strong>Verified By:</strong>{" "}
                  <code style={{ background: '#d4edda', padding: '2px 6px', borderRadius: 3 }}>
                    {d.verifiedBy.slice(0, 10) + "..." + d.verifiedBy.slice(-8)}
                  </code>
                </p>
              )}
            </div>

            {/* Transfer Status and Actions */}
            {d.isCurrentOwner && (
              <div style={{ 
                marginBottom: 15, 
                padding: 15, 
                background: d.transferRequested ? '#fff3cd' : d.transferRejected ? '#f8d7da' : '#e7f3ff',
                borderRadius: 6,
                border: d.transferRequested ? '1px solid #ffc107' : d.transferRejected ? '1px solid #dc3545' : '1px solid #bee5eb'
              }}>
                <h5 style={{ margin: '0 0 10px 0', color: '#495057' }}>🔄 Transfer Status</h5>
                
                {d.transferRequested ? (
                  <>
                    <p style={{ margin: '5px 0', fontSize: 14, color: 'orange', fontWeight: 'bold' }}>
                      ⏳ Transfer Pending Approval
                    </p>
                    <p style={{ margin: '5px 0', fontSize: 14 }}>
                      <strong>Buyer:</strong>{" "}
                      <code style={{ background: '#fff', padding: '2px 6px', borderRadius: 3 }}>
                        {d.pendingBuyer.slice(0, 10) + "..." + d.pendingBuyer.slice(-8)}
                      </code>
                    </p>
                    <button
                      onClick={() => cancelTransfer(d.id)}
                      style={{
                        marginTop: 10,
                        background: '#dc3545',
                        color: 'white',
                        padding: '8px 16px',
                        border: 'none',
                        borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: 14
                      }}
                    >
                      Cancel Request
                    </button>
                  </>
                ) : d.transferRejected ? (
                  <p style={{ margin: '5px 0', fontSize: 14, color: 'red', fontWeight: 'bold' }}>
                    ❌ Last Transfer Request Was Rejected
                  </p>
                ) : d.isVerified ? (
                  <>
                    <p style={{ margin: '5px 0 10px 0', fontSize: 14, color: 'green' }}>
                      ✅ Ready for Transfer
                    </p>
                    <button
                      onClick={() => toggleTransferForm(d.id)}
                      style={{
                        background: '#ffc107',
                        color: 'black',
                        padding: '8px 16px',
                        border: 'none',
                        borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: 14,
                        fontWeight: 'bold'
                      }}
                    >
                      {showTransferForm[d.id] ? '❌ Cancel' : '🔄 Request Transfer Ownership'}
                    </button>
                    
                    {showTransferForm[d.id] && (
                      <div style={{ marginTop: 15, padding: 15, background: '#fff', borderRadius: 6 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
                          Buyer Wallet Address:
                        </label>
                        <input
                          type="text"
                          placeholder="0x..."
                          value={buyerAddress[d.id] || ''}
                          onChange={(e) => handleBuyerAddressChange(d.id, e.target.value)}
                          style={{ 
                            width: '100%', 
                            padding: 10, 
                            border: '1px solid #ccc', 
                            borderRadius: 6,
                            fontSize: 14,
                            marginBottom: 10
                          }}
                        />
                        <button
                          onClick={() => requestTransfer(d.id)}
                          disabled={!buyerAddress[d.id]?.trim()}
                          style={{
                            background: buyerAddress[d.id]?.trim() ? '#28a745' : '#ccc',
                            color: 'white',
                            padding: '10px 20px',
                            border: 'none',
                            borderRadius: 6,
                            cursor: buyerAddress[d.id]?.trim() ? 'pointer' : 'not-allowed',
                            fontSize: 14,
                            fontWeight: 'bold'
                          }}
                        >
                          ✉️ Send Transfer Request
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <p style={{ margin: '5px 0', fontSize: 14, color: '#999' }}>
                    ⏳ Document must be verified before transfer
                  </p>
                )}
              </div>
            )}

            {/* If pending buyer */}
            {d.isPendingBuyer && (
              <div style={{ 
                marginBottom: 15, 
                padding: 15, 
                background: '#fff3cd',
                borderRadius: 6,
                border: '1px solid #ffc107'
              }}>
                <p style={{ margin: 0, fontSize: 14, color: 'orange', fontWeight: 'bold' }}>
                  ⏳ You are the pending buyer for this property. Awaiting official approval.
                </p>
              </div>
            )}

            {/* Transfer Chain - limited to user's ownership period */}
            <TransferChain chain={d.chain} />
          </div>
        ))
      )}
    </div>
  );
}