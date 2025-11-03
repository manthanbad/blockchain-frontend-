import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import TransferChain from '../components/TransferChain';

export default function OfficialDashboard({ user }) {
  const [docs, setDocs] = useState([]);
  const [docHash, setDocHash] = useState('');
  const [ownerAddr, setOwnerAddr] = useState('');
  const [loading, setLoading] = useState(false);

  const loadDocs = React.useCallback(async () => {
    if (!user?.contract) return;
    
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

        list.push({ id: i, ...parsedDoc, chain });
      }

      console.log("Loaded docs:", list);
      setDocs(list);
    } catch (err) {
      console.error("Error loading documents:", err);
    }
  }, [user?.contract]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const handlePdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      alert("Please upload a PDF file only!");
      return;
    }

    setLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const hash = ethers.sha256(new Uint8Array(buffer));
      setDocHash(hash);
    } catch (err) {
      console.error("Error generating hash:", err);
      alert("Failed to generate hash!");
    } finally {
      setLoading(false);
    }
  };

  const register = async () => {
    if (!docHash || !ownerAddr) {
      alert("Please upload a PDF and enter owner address");
      return;
    }
    
    if (!ethers.isAddress(ownerAddr)) {
      alert("Invalid wallet address format");
      return;
    }

    try {
      const tx = await user.contract.registerDocument(docHash, ownerAddr);
      await tx.wait();
      alert("Document registered successfully!");
      setDocHash('');
      setOwnerAddr('');
      // Reset file input
      const fileInput = document.getElementById('pdfInput');
      if (fileInput) fileInput.value = '';
      loadDocs();
    } catch (err) {
      console.error("Registration failed:", err);
      alert("Transaction failed: " + (err.reason || err.message));
    }
  };

  const verify = async (id) => {
    try {
      const tx = await user.contract.verifyDocument(id);
      await tx.wait();
      alert("Document verified successfully!");
      loadDocs();
    } catch (err) {
      console.error("Verification failed:", err);
      alert("Verification failed: " + (err.reason || err.message));
    }
  };

  const approve = async (id) => {
    if (!window.confirm("Are you sure you want to approve this transfer?")) {
      return;
    }
    try {
      const tx = await user.contract.approveTransfer(id);
      await tx.wait();
      alert("Transfer approved successfully!");
      loadDocs();
    } catch (err) {
      console.error("Approval failed:", err);
      alert("Approval failed: " + (err.reason || err.message));
    }
  };

  const reject = async (id) => {
    if (!window.confirm("Are you sure you want to reject this transfer?")) {
      return;
    }
    try {
      const tx = await user.contract.rejectTransfer(id);
      await tx.wait();
      alert("Transfer rejected!");
      loadDocs();
    } catch (err) {
      console.error("Rejection failed:", err);
      alert("Rejection failed: " + (err.reason || err.message));
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif', maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ background: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: 0, color: '#2c3e50' }}>🏛️ Official Dashboard</h2>
        <p style={{ margin: '10px 0 0 0', color: '#666' }}>
          Logged in as:{" "}
          <code style={{ background: '#f0f0f0', padding: '2px 8px', borderRadius: 4 }}>
            {user.address.slice(0, 10)}...{user.address.slice(-8)}
          </code>
        </p>
      </div>

      {/* Register new document section */}
      <div
        style={{
          border: '2px solid #007bff',
          borderRadius: 10,
          padding: 20,
          margin: '20px 0',
          background: '#f8f9fa',
        }}
      >
        <h3 style={{ marginTop: 0, color: '#007bff' }}>📄 Register New Document</h3>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>
            Upload PDF Document:
          </label>
          <input
            id="pdfInput"
            type="file"
            accept=".pdf"
            onChange={handlePdf}
            style={{ padding: 8 }}
          />
          {loading && <p style={{ color: '#007bff', marginTop: 10 }}>⏳ Generating hash...</p>}
          {docHash && (
            <div style={{ marginTop: 10, padding: 10, background: '#e7f3ff', borderRadius: 6 }}>
              <strong>Generated Hash:</strong>{" "}
              <code style={{ fontSize: 12, wordBreak: 'break-all' }}>{docHash}</code>
            </div>
          )}
        </div>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>
            Owner Wallet Address:
          </label>
          <input
            placeholder="0x..."
            value={ownerAddr}
            onChange={(e) => setOwnerAddr(e.target.value)}
            style={{ width: '100%', padding: 10, border: '1px solid #ccc', borderRadius: 6, fontSize: 14 }}
          />
        </div>
        <button
          onClick={register}
          disabled={!docHash || !ownerAddr}
          style={{
            background: docHash && ownerAddr ? '#28a745' : '#ccc',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: 6,
            cursor: docHash && ownerAddr ? 'pointer' : 'not-allowed',
            fontSize: 16,
            fontWeight: 'bold'
          }}
        >
          ✅ Register Document
        </button>
      </div>

      {/* Documents List */}
      <h3 style={{ color: '#2c3e50' }}>📋 All Registered Documents</h3>
      {docs.length === 0 ? (
        <p style={{ color: '#999', fontStyle: 'italic' }}>No documents found.</p>
      ) : (
        docs.map((d) => (
          <div
            key={d.id}
            style={{
              border: '1px solid #ddd',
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
                <code style={{ background: '#e7f3ff', padding: '2px 6px', borderRadius: 3 }}>
                  {d.currentOwner ? d.currentOwner.slice(0, 10) + "..." + d.currentOwner.slice(-8) : "N/A"}
                </code>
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
                  <span style={{ color: 'red', fontWeight: 'bold' }}>❌ No</span>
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
              
              {!d.isVerified && (
                <button
                  onClick={() => verify(d.id)}
                  style={{
                    marginTop: 10,
                    background: '#007bff',
                    color: 'white',
                    padding: '8px 16px',
                    border: 'none',
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 'bold'
                  }}
                >
                  ✓ Verify Document
                </button>
              )}
            </div>

            {/* Transfer Request Section */}
            {(d.transferRequested || d.transferRejected) && (
              <div style={{ 
                marginBottom: 15, 
                padding: 15, 
                background: d.transferRequested ? '#fff3cd' : '#f8d7da',
                borderRadius: 6,
                border: d.transferRequested ? '1px solid #ffc107' : '1px solid #dc3545'
              }}>
                <h5 style={{ margin: '0 0 10px 0', color: '#495057' }}>🔄 Transfer Request</h5>
                <p style={{ margin: '5px 0', fontSize: 14 }}>
                  <strong>Transfer Requested:</strong>{" "}
                  {d.transferRequested ? (
                    <span style={{ color: 'orange', fontWeight: 'bold' }}>⏳ Pending</span>
                  ) : d.transferRejected ? (
                    <span style={{ color: 'red', fontWeight: 'bold' }}>❌ Rejected</span>
                  ) : (
                    <span style={{ color: 'gray' }}>No</span>
                  )}
                </p>
                {d.transferRequested && d.pendingBuyer && d.pendingBuyer !== ethers.ZeroAddress && (
                  <>
                    <p style={{ margin: '5px 0', fontSize: 14 }}>
                      <strong>Pending Buyer:</strong>{" "}
                      <code style={{ background: '#fff', padding: '2px 6px', borderRadius: 3 }}>
                        {d.pendingBuyer.slice(0, 10) + "..." + d.pendingBuyer.slice(-8)}
                      </code>
                    </p>
                    <div style={{ marginTop: 10 }}>
                      <button
                        onClick={() => approve(d.id)}
                        style={{
                          background: 'green',
                          color: 'white',
                          padding: '8px 16px',
                          border: 'none',
                          borderRadius: 6,
                          marginRight: 10,
                          cursor: 'pointer',
                          fontSize: 14,
                          fontWeight: 'bold'
                        }}
                      >
                        ✅ Approve Transfer
                      </button>
                      <button
                        onClick={() => reject(d.id)}
                        style={{
                          background: 'red',
                          color: 'white',
                          padding: '8px 16px',
                          border: 'none',
                          borderRadius: 6,
                          cursor: 'pointer',
                          fontSize: 14,
                          fontWeight: 'bold'
                        }}
                      >
                        ❌ Reject Transfer
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Transfer Chain */}
            <TransferChain chain={d.chain} />
          </div>
        ))
      )}
    </div>
  );
}