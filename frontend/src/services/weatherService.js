import axiosInstance from './axiosInstance';

export const weatherService = {
  getCurrentWeather: async (district) => {
    try {
      const response = await axiosInstance.get(`/api/weather/current?district=${district}`, {
        baseURL: '/' // Override default /api/v1 baseURL
      });
      return response.data;
    } catch (error) {
      console.error('Weather API error:', error);
      return { error: true };
    }
  },

  getWeatherIconType: (iconCode) => {
    if (!iconCode) return 'cloud';
    const code = iconCode.substring(0, 2);
    switch (code) {
      case '01': return 'sun';
      case '09':
      case '10': return 'rain';
      case '11': return 'lightning';
      case '13': return 'snow';
      case '50': return 'mist';
      default: return 'cloud';
    }
  }
};
