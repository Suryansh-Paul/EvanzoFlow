import { apiClient } from '../api/axios';

const AI_TIMEOUT = 120000; // model calls can be slow

export function aiErrorMessage(err, fallback = 'The AI request failed. Please try again.') {
  return err?.response?.data?.message || err?.parsed?.message || err?.message || fallback;
}

export const aiService = {
  // POST /api/resume/upload (multipart, field "file")
  async uploadResume(file) {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post('/api/resume/upload', form, { timeout: AI_TIMEOUT });
    return data;
  },
  // POST /api/ai/score-resume (multipart: file, targetRole)
  async scoreResume(file, targetRole) {
    const form = new FormData();
    form.append('file', file);
    form.append('targetRole', (targetRole || '').trim() || 'Software Engineer');
    const { data } = await apiClient.post('/api/ai/score-resume', form, { timeout: AI_TIMEOUT });
    return data;
  },
  // POST /api/ai/job-gap/{jobId}[?resumeId=]
  async jobGap(jobId, resumeId) {
    const { data } = await apiClient.post(`/api/ai/job-gap/${jobId}`, null, { params: resumeId ? { resumeId } : undefined, timeout: AI_TIMEOUT });
    return data;
  },
  // POST /api/ai/generate-jd
  async generateJd(body) {
    const { data } = await apiClient.post('/api/ai/generate-jd', body, { timeout: AI_TIMEOUT });
    return data;
  },
  // POST /api/ai/analyze-application/{id}
  async analyzeApplication(applicationId) {
    const { data } = await apiClient.post(`/api/ai/analyze-application/${applicationId}`, null, { timeout: AI_TIMEOUT });
    return data;
  },
};
