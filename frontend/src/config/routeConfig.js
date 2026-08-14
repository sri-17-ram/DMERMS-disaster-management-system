import { ROLES } from './roles';

export const routeConfig = [
  { path: '/dashboard', component: 'DashboardRouter', roles: Object.values(ROLES) },
  { path: '/analytics', component: 'AnalyticsDashboard', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  
  { path: '/disasters', component: 'DisasterManagementPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/district-disasters', component: 'DisasterManagementPage', roles: [ROLES.DISTRICT_OFFICER] },
  { path: '/assigned-disasters', component: 'DisasterManagementPage', roles: [ROLES.RESCUE_TEAM_COORDINATOR, ROLES.FIELD_AGENT] },
  
  { path: '/map', component: 'LiveMapPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.RESCUE_TEAM] },
  { path: '/live-location', component: 'LiveMapPage', roles: [ROLES.FIELD_AGENT] },
  
  { path: '/sos', component: 'SOSPage', roles: [ROLES.RESCUE_TEAM, ROLES.FIELD_AGENT, ROLES.VOLUNTEER, ROLES.CITIZEN] },
  { path: '/sos-dispatch', component: 'SOSDispatchPage', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  
  { path: '/teams', component: 'RescueTeamPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/assigned-teams', component: 'RescueTeamPage', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  
  { path: '/resources', component: 'ResourceTrackerPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.SHELTER_MANAGER] },
  { path: '/assigned-resources', component: 'ResourceTrackerPage', roles: [ROLES.RESCUE_TEAM_COORDINATOR] },
  { path: '/resources-assigned', component: 'ResourceTrackerPage', roles: [ROLES.RESCUE_TEAM] },
  
  { path: '/operations', component: 'RescueOperationsPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RESCUE_TEAM_COORDINATOR] },
  { path: '/assigned-missions', component: 'RescueOperationsPage', roles: [ROLES.RESCUE_TEAM] },
  { path: '/mission-updates', component: 'IncidentReportPage', roles: [ROLES.RESCUE_TEAM] },
  
  { path: '/users', component: 'UserManagementPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/volunteers', component: 'VolunteerManagementPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  
  { path: '/alerts', component: 'AlertCenterPage', roles: [ROLES.VOLUNTEER, ROLES.CITIZEN] },
  { path: '/emergency-alerts', component: 'AlertCenterPage', roles: [ROLES.CITIZEN] },
  { path: '/nearby-disasters', component: 'DisasterManagementPage', roles: [ROLES.VOLUNTEER] },
  
  { path: '/reports', component: 'IncidentReportPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.FIELD_AGENT, ROLES.RESCUE_TEAM, ROLES.VOLUNTEER] },
  { path: '/report-disaster', component: 'IncidentReportPage', roles: [ROLES.CITIZEN] },
  { path: '/request-rescue', component: 'SOSPage', roles: [ROLES.CITIZEN] },
  { path: '/ai-intelligence', component: 'AIEmergencyIntelligencePage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.FIELD_AGENT] },
  { path: '/ai-assistant', component: 'AIEmergencyIntelligencePage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.RESCUE_TEAM_COORDINATOR, ROLES.FIELD_AGENT] },
  { path: '/notifications', component: 'NotificationCenterPage', roles: Object.values(ROLES) },
  { path: '/admin-notifications', component: 'AdminSendNotificationPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  { path: '/audit', component: 'AuditPage', roles: [ROLES.SUPER_ADMIN] },
  { path: '/settings', component: 'SettingsPage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN] },
  
  { path: '/my-tasks', component: 'VolunteerDashboard', roles: [ROLES.FIELD_AGENT] },
  { path: '/assigned-tasks', component: 'VolunteerDashboard', roles: [ROLES.VOLUNTEER] },
  
  { path: '/shelters', component: 'InfrastructurePage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER, ROLES.VOLUNTEER] },
  { path: '/nearby-shelters', component: 'InfrastructurePage', roles: [ROLES.CITIZEN] },
  { path: '/shelter-status', component: 'InfrastructurePage', roles: [ROLES.SHELTER_MANAGER] },
  { path: '/occupancy', component: 'InfrastructurePage', roles: [ROLES.SHELTER_MANAGER] },
  { path: '/evacuees', component: 'UserManagementPage', roles: [ROLES.SHELTER_MANAGER] },
  
  { path: '/hospitals', component: 'InfrastructurePage', roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISTRICT_OFFICER] },
  
  { path: '/weather', component: 'AnalyticsDashboard', roles: [ROLES.CITIZEN] },
  
  { path: '/profile', component: 'ProfilePage', roles: Object.values(ROLES) }
];
