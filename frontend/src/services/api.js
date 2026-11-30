import axios from 'axios';

// Both web browser (localhost:5173) and Android app (over adb reverse tcp:8000 tcp:8000)
// connect strictly to http://localhost:8000/api
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export const searchDiseaseResearch = async (query) => {
  const response = await apiClient.get('/search', { params: { q: query } });
  return response.data;
};

export const getDiseaseDiscovery = async (disease) => {
  const response = await apiClient.get('/discovery', { params: { disease } });
  return response.data;
};

export const getGenomicsData = async (disease) => {
  const response = await apiClient.get('/genomics', { params: { disease } });
  return response.data;
};

export const getGeneDetails = async (symbol) => {
  const response = await apiClient.get(`/gene/${symbol}`);
  return response.data;
};

export const anchorProvenanceRecord = async ({ reportHash, diseaseName, sourceIds = [], txHash = null, attestorAddress = null, mode = 'polygon_amoy' }) => {
  const response = await apiClient.post('/provenance/anchor', {
    report_hash: reportHash,
    disease_name: diseaseName,
    source_ids: sourceIds,
    tx_hash: txHash,
    attestor_address: attestorAddress,
    mode: mode,
  });
  return response.data;
};

export const verifyProvenanceRecord = async ({ reportHash = null, payloadJson = null }) => {
  const response = await apiClient.post('/provenance/verify', {
    report_hash: reportHash,
    payload_json: payloadJson,
  });
  return response.data;
};

export const verifyOnChainReport = async (reportHash, txHash = null) => {
  return verifyProvenanceRecord({ reportHash });
};

export const getAIRecommendedWeights = async (diseaseQuery) => {
  const response = await apiClient.post('/ai-weights', { disease_query: diseaseQuery });
  return response.data;
};
