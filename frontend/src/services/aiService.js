import axiosInstance from './axiosInstance';

export const aiService = {
  getChatResponse: async (query) => {
    try {
      const response = await axiosInstance.post('/ai/chat', { message: query });
      return { text: response.data.answer, timestamp: new Date() };
    } catch (error) {
      console.error('AI Service Error:', error);
      return { text: 'AI service unavailable. Please try again later.', timestamp: new Date() };
    }
  },

  getDecisionSupport: async (disasterLat, disasterLng) => {
    try {
      const response = await axiosInstance.post('/ai/decision-support', { lat: disasterLat, lng: disasterLng });
      return response.data;
    } catch (error) {
      console.error('Decision Support Error:', error);
      return {
        nearestShelter: { name: 'Unknown', distance: 'N/A', eta: 'N/A' },
        nearestHospital: { name: 'Unknown', distance: 'N/A', eta: 'N/A' },
        nearestTeam: { name: 'Unknown', distance: 'N/A', eta: 'N/A' },
        priority: 'UNKNOWN',
        actionPlan: ['Unable to reach decision support engine. Follow standard protocols.']
      };
    }
  }
};
