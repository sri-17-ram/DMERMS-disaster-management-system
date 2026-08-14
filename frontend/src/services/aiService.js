import axiosInstance from './axiosInstance';

export const aiService = {
  getEmergencyIntelligence: async () => {
    try {
      const response = await axiosInstance.get('/ai/emergency-intelligence');
      return response.data?.data || response.data;
    } catch (error) {
      console.error('AI Emergency Intelligence Error:', error);
      return null;
    }
  },

  getDecisionSupport: async (disasterLat, disasterLng) => {
    try {
      const response = await axiosInstance.post('/ai/decision-support', { lat: disasterLat, lng: disasterLng });
      return response.data?.data || response.data;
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
