import { ROLES } from './roles';

export const sidebarConfig = [
  // Dashboard
  { path: '/dashboard', label: 'Dashboard', icon: 'IconDashboard', roles: Object.values(ROLES) },
  
  // Disasters
  { path: '/disasters', label: 'Disasters', icon: 'IconWave', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/district-disasters', label: 'District Disasters', icon: 'IconWave', roles: [ROLES.DISTRICT_OFFICER] },
  { path: '/assigned-disasters', label: 'Assigned Disasters', icon: 'IconWave', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  
  // Live Map / Maps
  { path: '/map', label: 'Live Map', icon: 'IconMap', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.RESCUE_TEAM] },
  { path: '/live-location', label: 'Live Location', icon: 'IconMap', roles: [ROLES.FIELD_AGENT] },
  
  // Users / Teams
  { path: '/users', label: 'Users', icon: 'IconUsers', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/teams', label: 'Rescue Teams', icon: 'IconShield', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/assigned-teams', label: 'Assigned Rescue Teams', icon: 'IconShield', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  
  // Operations / Missions / Tasks
  { path: '/operations', label: 'Operations', icon: 'IconSettings', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RESCUE_TEAM_COORDINATOR] },
  { path: '/assigned-missions', label: 'Assigned Missions', icon: 'IconShield', roles: [ROLES.RESCUE_TEAM] },
  { path: '/mission-updates', label: 'Mission Updates', icon: 'IconFileText', roles: [ROLES.RESCUE_TEAM] },
  { path: '/my-tasks', label: 'My Tasks', icon: 'IconFileText', roles: [ROLES.FIELD_AGENT] },
  { path: '/assigned-tasks', label: 'Assigned Tasks', icon: 'IconFileText', roles: [ROLES.VOLUNTEER] },
  
  // Resources
  { path: '/resources', label: 'Resources', icon: 'IconBox', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.SHELTER_MANAGER] },
  { path: '/assigned-resources', label: 'Assigned Resources', icon: 'IconBox', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  { path: '/resources-assigned', label: 'Resources Assigned', icon: 'IconBox', roles: [ROLES.RESCUE_TEAM] },
  
  // Shelters & Hospitals
  { path: '/shelters', label: 'Shelters', icon: 'IconMap', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.VOLUNTEER] },
  { path: '/nearby-shelters', label: 'Nearby Shelters', icon: 'IconMap', roles: [ROLES.CITIZEN] },
  { path: '/shelter-status', label: 'Shelter Status', icon: 'IconMap', roles: [ROLES.SHELTER_MANAGER] },
  { path: '/occupancy', label: 'Occupancy', icon: 'IconUsers', roles: [ROLES.SHELTER_MANAGER] },
  { path: '/evacuees', label: 'Evacuees', icon: 'IconUsers', roles: [ROLES.SHELTER_MANAGER] },
  { path: '/hospitals', label: 'Hospitals', icon: 'IconSettings', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER] },
  
  // SOS & Alerts
  { path: '/sos-dispatch', label: 'SOS Dispatch', icon: 'IconShield', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  { path: '/sos', label: 'SOS', icon: 'IconBell', roles: [ROLES.RESCUE_TEAM, ROLES.FIELD_AGENT, ROLES.VOLUNTEER, ROLES.CITIZEN] },
  { path: '/emergency-alerts', label: 'Emergency Alerts', icon: 'IconBell', roles: [ROLES.CITIZEN] },
  { path: '/request-rescue', label: 'Request Rescue', icon: 'IconWave', roles: [ROLES.CITIZEN] },
  { path: '/nearby-disasters', label: 'Nearby Disasters', icon: 'IconWave', roles: [ROLES.VOLUNTEER] },
  
  // Volunteers
  { path: '/volunteers', label: 'Volunteers', icon: 'IconUsers', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  
  // Analytics & Reports
  { path: '/analytics', label: 'Analytics', icon: 'IconDashboard', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/reports', label: 'Reports', icon: 'IconFileText', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.FIELD_AGENT, ROLES.RESCUE_TEAM, ROLES.VOLUNTEER] },
  { path: '/report-disaster', label: 'Report Disaster', icon: 'IconWave', roles: [ROLES.CITIZEN] },
  { path: '/my-reports', label: 'My Reports', icon: 'IconFileText', roles: Object.values(ROLES) },
  
  // Notifications, AI, Settings, Profile
  { path: '/notifications', label: 'Notifications', icon: 'IconBell', roles: Object.values(ROLES) },
  { path: '/ai-intelligence', label: 'AI Emergency Intelligence', icon: 'IconCompass', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.FIELD_AGENT] },
  { path: '/weather', label: 'Weather', icon: 'IconSun', roles: [ROLES.CITIZEN] },
  { path: '/settings', label: 'Settings', icon: 'IconSettings', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/audit', label: 'Audit Logs', icon: 'IconList', roles: [ROLES.SUPER_ADMIN] },
  { path: '/profile', label: 'Profile', icon: 'IconSettings', roles: Object.values(ROLES) }
];
