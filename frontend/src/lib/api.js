import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const client = axios.create({ baseURL: API, timeout: 30000 });

export const api = {
  kpis: () => client.get("/dashboard/kpis").then((r) => r.data),
  pipeline: () => client.get("/dashboard/pipeline").then((r) => r.data),
  policies: (params = {}) => client.get("/policies", { params }).then((r) => r.data),
  policy: (id) => client.get(`/policies/${id}`).then((r) => r.data),
  runCheck: (id) => client.post(`/policies/${id}/check`).then((r) => r.data),
  decision: (id, action) => client.post(`/policies/${id}/decision`, { action }).then((r) => r.data),
  exceptions: () => client.get("/exceptions").then((r) => r.data),
  meta: () => client.get("/meta").then((r) => r.data),
  explain: (id, discrepancy) =>
    client.post(`/policies/${id}/explain`, { discrepancy }).then((r) => r.data),
  validationRules: (lob) => client.get("/validation-rules", { params: lob ? { lob } : {} }).then((r) => r.data),
  integrations: () => client.get("/integrations").then((r) => r.data),
  decisionMatrix: () => client.get("/decision-matrix").then((r) => r.data),
  operatingModel: () => client.get("/operating-model").then((r) => r.data),
  reports: (id) => client.get(`/policies/${id}/reports`).then((r) => r.data),
  exceptionAction: (id, discId, action) =>
    client.post(`/policies/${id}/exceptions/${discId}/action`, { action }).then((r) => r.data),
  carriers: () => client.get("/carriers").then((r) => r.data),
  carrier: (id) => client.get(`/carriers/${id}`).then((r) => r.data),
  clearance: (id) => client.get(`/policies/${id}/clearance`).then((r) => r.data),
};
