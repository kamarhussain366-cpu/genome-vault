import React, { useState } from 'react';
import {
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  Wallet,
  Lock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Search,
  Server,
  FileCheck2,
  FileX2,
  Layers
} from 'lucide-react';
import { BrowserProvider, Contract } from 'ethers';
import { anchorProvenanceRecord, verifyProvenanceRecord } from '../services/api';

const PROVENANCE_ABI = [
  "function recordProvenance(bytes32 _reportHash, string calldata _diseaseQuery, string[] calldata _sourceIds) external",
  "function verifyProvenance(bytes32 _reportHash) external view returns (bool exists, address researcher, uint256 timestamp, string memory diseaseQuery)",
  "event ProvenanceRecorded(bytes32 indexed reportHash, string diseaseQuery, string[] sourceIds, uint256 timestamp, address indexed researcher)"
];

const POLYGON_AMOY_CHAIN_ID = '0x13882'; // 80002 in hex
const DEFAULT_CONTRACT = import.meta.env.VITE_PROVENANCE_CONTRACT_ADDRESS || '0x438676a913f8C843c0883d463A2f970e53f19114';

export default function ProvenanceBadge({ provenance }) {
  const [copied, setCopied] = useState(false);
  const [isAnchoring, setIsAnchoring] = useState(false);
  const [anchorSuccess, setAnchorSuccess] = useState(null);
  const [anchorError, setAnchorError] = useState(null);

  // Verifier Drawer state
  const [showVerifier, setShowVerifier] = useState(false);
  const [verifyInputHash, setVerifyInputHash] = useState(provenance?.report_hash || '');
  const [testPayloadSnippet, setTestPayloadSnippet] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  if (!provenance) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(provenance.report_hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. Dual Anchoring: Polygon Amoy via MetaMask
  const handleAnchorOnPolygon = async () => {
    setIsAnchoring(true);
    setAnchorError(null);
    setAnchorSuccess(null);

    try {
      if (!window.ethereum) {
        throw new Error('MetaMask or Web3 wallet not detected. Use "Anchor to Local Ledger" for offline demo.');
      }

      const provider = new BrowserProvider(window.ethereum);
      // Switch or add Polygon Amoy
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: POLYGON_AMOY_CHAIN_ID }],
        });
      } catch (switchError) {
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: POLYGON_AMOY_CHAIN_ID,
                chainName: 'Polygon Amoy Testnet',
                nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
                rpcUrls: ['https://rpc-amoy.polygon.technology/'],
                blockExplorerUrls: ['https://amoy.polygonscan.com/'],
              },
            ],
          });
        } else {
          throw switchError;
        }
      }

      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();
      const contract = new Contract(DEFAULT_CONTRACT, PROVENANCE_ABI, signer);

      // Call smart contract
      const tx = await contract.recordProvenance(
        provenance.report_hash,
        provenance.disease_query || 'Biomedical Report',
        provenance.source_ids || []
      );
      const receipt = await tx.wait();

      // Record in backend
      const res = await anchorProvenanceRecord({
        reportHash: provenance.report_hash,
        diseaseName: provenance.disease_query || 'Biomedical Report',
        sourceIds: provenance.source_ids || [],
        txHash: receipt.hash,
        attestorAddress: userAddress,
        mode: 'polygon_amoy',
      });

      setAnchorSuccess({
        txHash: receipt.hash,
        explorerUrl: `https://amoy.polygonscan.com/tx/${receipt.hash}`,
        network: 'Polygon Amoy Testnet (Chain 80002)',
        attestor: userAddress,
      });
    } catch (err) {
      console.error('Web3 anchoring error:', err);
      setAnchorError(err.message || 'Polygon Amoy transaction rejected or failed.');
    } finally {
      setIsAnchoring(false);
    }
  };

  // 2. Dual Anchoring: Local Cryptographic Ledger (Zero Extension Demo)
  const handleAnchorLocalLedger = async () => {
    setIsAnchoring(true);
    setAnchorError(null);
    setAnchorSuccess(null);

    try {
      const res = await anchorProvenanceRecord({
        reportHash: provenance.report_hash,
        diseaseName: provenance.disease_query || 'Biomedical Report',
        sourceIds: provenance.source_ids || [],
        mode: 'local_ledger',
      });

      setAnchorSuccess({
        txHash: res.tx_hash,
        network: 'Local Cryptographic Audit Ledger',
        attestor: '0x71C83952b6F...8976',
        message: res.message,
      });
    } catch (err) {
      setAnchorError('Failed to anchor to local cryptographic ledger.');
    } finally {
      setIsAnchoring(false);
    }
  };

  // 3. Interactive Tamper-Check Verifier
  const handleRunVerification = async () => {
    setIsVerifying(true);
    setVerificationResult(null);

    try {
      let payloadJson = null;
      if (testPayloadSnippet.trim()) {
        try {
          payloadJson = JSON.parse(testPayloadSnippet.trim());
        } catch (e) {
          setVerificationResult({
            is_valid: false,
            status: 'TAMPERED_OR_NOT_FOUND',
            message: 'Invalid JSON format in payload snippet. Please provide valid JSON.',
          });
          setIsVerifying(false);
          return;
        }
      }

      const res = await verifyProvenanceRecord({
        reportHash: verifyInputHash.trim() || provenance.report_hash,
        payloadJson: payloadJson,
      });
      setVerificationResult(res);
    } catch (err) {
      setVerificationResult({
        is_valid: false,
        status: 'TAMPERED_OR_NOT_FOUND',
        message: 'Could not connect to verification endpoint.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 mb-6 shadow-xs">
      {/* 1. Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-50 border border-purple-100 rounded-xl text-purple-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Research Provenance & Cryptographic Attestation
            </h2>
            <p className="text-xs text-slate-500">
              Deterministic SHA-256 fingerprint anchored on Polygon Amoy Testnet (Chain ID 80002)
            </p>
          </div>
        </div>

        {/* Verification Status Pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-purple-600" />
            <span>{provenance.verification_status || 'Cryptographically Sealed'}</span>
          </span>
          <button
            onClick={() => {
              setShowVerifier(!showVerifier);
              setVerifyInputHash(provenance.report_hash);
            }}
            className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer flex items-center gap-1"
          >
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <span>{showVerifier ? 'Close Verifier' : 'Verify Integrity'}</span>
          </button>
        </div>
      </div>

      {/* 2. Fingerprint Card Surface */}
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 mb-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Canonical SHA-256 Digest
            </span>
            <div className="flex items-center gap-2 mt-1">
              <code className="text-xs font-mono font-bold text-purple-900 bg-white px-2.5 py-1 rounded-md border border-slate-200 max-w-xs sm:max-w-md truncate">
                {provenance.report_hash}
              </code>
              <button
                onClick={handleCopy}
                className="p-1.5 hover:bg-white rounded-md text-slate-500 hover:text-purple-700 transition-colors border border-transparent hover:border-slate-200 cursor-pointer"
                title="Copy SHA-256 Fingerprint"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="text-right text-xs text-slate-500 font-mono">
            <div>Attested: <strong className="text-slate-700">{provenance.timestamp}</strong></div>
            <div className="text-[11px] text-slate-400 mt-0.5">Network: Polygon Amoy (80002)</div>
          </div>
        </div>

        {/* Cited Ground-Truth Source Badges */}
        {provenance.source_ids && provenance.source_ids.length > 0 && (
          <div className="pt-3 border-t border-slate-200/70">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Cited Ground-Truth Source Records ({provenance.source_ids.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {provenance.source_ids.slice(0, 10).map((sid, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-mono text-slate-700 font-medium"
                >
                  {sid}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Privacy-First Architecture Notice */}
        <div className="mt-3.5 pt-2.5 border-t border-slate-200/60 text-[11px] text-slate-500 flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
          <span>
            <strong>Privacy-First Architecture:</strong> Only cryptographic hashes, source IDs, and timestamps are anchored for verification. Raw genomic sequences remain strictly off-chain.
          </span>
        </div>
      </div>

      {/* 3. Action Buttons: Dual Anchoring */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Button 1: MetaMask / Polygon Amoy */}
          <button
            onClick={handleAnchorOnPolygon}
            disabled={isAnchoring}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>{isAnchoring ? 'Connecting...' : 'Connect Wallet & Anchor to Polygon Amoy'}</span>
          </button>

          {/* Button 2: Local Cryptographic Ledger (Demo without MetaMask) */}
          <button
            onClick={handleAnchorLocalLedger}
            disabled={isAnchoring}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors cursor-pointer"
          >
            <Server className="w-3.5 h-3.5 text-slate-500" />
            <span>Anchor to Local Cryptographic Ledger</span>
          </button>
        </div>

        {/* Block Explorer Link */}
        <a
          href="https://amoy.polygonscan.com/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:underline"
        >
          <span>PolygonScan Amoy Explorer</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Anchor Success / Error Banner */}
      {anchorSuccess && (
        <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2.5">
          <FileCheck2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="block font-bold">Successfully Anchored!</strong>
            <span className="block mt-0.5">Network: {anchorSuccess.network}</span>
            {anchorSuccess.txHash && (
              <div className="mt-1 font-mono text-[11px] truncate">
                Tx: {anchorSuccess.txHash}
              </div>
            )}
            {anchorSuccess.explorerUrl && (
              <a
                href={anchorSuccess.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-bold text-emerald-700 underline"
              >
                <span>View on PolygonScan</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {anchorError && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{anchorError}</span>
        </div>
      )}

      {/* 4. Interactive Tamper-Check Verifier Drawer */}
      {showVerifier && (
        <div className="mt-5 pt-5 border-t border-slate-200 animate-fadeIn">
          <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-4.5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-purple-600" />
                <span>Interactive Tamper-Check Verifier</span>
              </h4>
              <span className="text-[11px] text-slate-500">Live cryptographic hash recalculator</span>
            </div>

            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              Verify an existing report hash against the cryptographic ledger, or paste a customized JSON payload to test tamper detection live.
            </p>

            <div className="space-y-3">
              {/* Hash input */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Report SHA-256 Fingerprint to Verify:
                </label>
                <input
                  type="text"
                  value={verifyInputHash}
                  onChange={(e) => setVerifyInputHash(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                />
              </div>

              {/* Optional Payload Snippet to test tampering */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    Optional: Edit / Paste Research JSON (to test tamper detection):
                  </label>
                  <button
                    onClick={() => {
                      setTestPayloadSnippet(JSON.stringify({
                        disease: provenance.disease_query || "alzheimer's disease",
                        efo_id: "EFO_0000249",
                        gene_symbols: ["APOE", "APP"],
                        tampered_flag: false
                      }, null, 2));
                    }}
                    className="text-[10px] text-purple-600 hover:underline cursor-pointer"
                  >
                    Load Sample Snippet
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={testPayloadSnippet}
                  onChange={(e) => setTestPayloadSnippet(e.target.value)}
                  placeholder='Leave blank to verify hash directly, or paste JSON: {"disease": "alzheimer", "tampered": false}'
                  className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={handleRunVerification}
                  disabled={isVerifying}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  {isVerifying ? 'Recalculating & Checking...' : 'Run Cryptographic Integrity Check'}
                </button>
              </div>

              {/* Verification Result Banner */}
              {verificationResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs mt-3 flex items-start gap-2.5 ${
                    verificationResult.is_valid && verificationResult.status === 'VERIFIED_AUTHENTIC'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  {verificationResult.is_valid && verificationResult.status === 'VERIFIED_AUTHENTIC' ? (
                    <FileCheck2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <FileX2 className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <strong className="block font-bold text-sm">
                      {verificationResult.status === 'VERIFIED_AUTHENTIC'
                        ? 'Verified Authentic & Unmodified'
                        : 'Integrity Mismatch / Tampered'}
                    </strong>
                    <p className="mt-0.5 text-xs leading-relaxed">{verificationResult.message}</p>
                    {verificationResult.computed_hash && (
                      <div className="mt-1.5 font-mono text-[10px] bg-white/70 p-1.5 rounded border border-slate-200/60">
                        Computed Digest: {verificationResult.computed_hash}
                      </div>
                    )}
                    {verificationResult.timestamp && (
                      <div className="mt-1 text-[11px] text-slate-500">
                        Attested Timestamp: {verificationResult.timestamp}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
