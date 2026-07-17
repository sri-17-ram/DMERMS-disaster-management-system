import { ROLES } from './roles';

export const dashboardConfig = {
  [ROLES.SUPER_ADMIN]: 'AdminDashboard',
  [ROLES.ADMIN]: 'AdminDashboard',
  [ROLES.DISTRICT_OFFICER]: 'AdminDashboard',
  [ROLES.RESCUE_TEAM_COORDINATOR]: 'AdminDashboard',
  [ROLES.RESCUE_TEAM]: 'AdminDashboard',
  [ROLES.FIELD_AGENT]: 'AdminDashboard',
  [ROLES.VOLUNTEER]: 'AdminDashboard',
  [ROLES.SHELTER_MANAGER]: 'AdminDashboard',
  [ROLES.CITIZEN]: 'AdminDashboard'
};
