import { apiClient } from '../api/axios';

// Only fields in InterviewRequest are sent: round, interviewDate, mode, feedback, status, applicationId.
const pick = ({ round, interviewDate, mode, feedback, status, applicationId }) => ({
  round,
  interviewDate,
  mode,
  feedback: feedback || null,
  status,
  applicationId,
});

export const interviewService = {
  async forCandidate() {
    const { data } = await apiClient.get('/api/interviews/candidate');
    return data;
  },
  async forEmployer() {
    const { data } = await apiClient.get('/api/interviews/employer');
    return data;
  },
  async get(id) {
    const { data } = await apiClient.get(`/api/interview/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/api/interview', pick(payload));
    return data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/api/interview/${id}`, pick(payload));
    return data;
  },
  async remove(id) {
    await apiClient.delete(`/api/interview/${id}`);
  },
};
