import { environment } from '@env/environment';

export const SystemRoutingEnum = {
  LANDING_PAGE: 'home',
  HOME: environment.HOME_PAGE ? environment.HOME_PAGE : 'data-management',
  ENT_ROLE_HOME: environment.ENT_HOME_PAGE
    ? environment.ENT_HOME_PAGE
    : 'business-report',
  AUTH: 'auth',
  USER_PROFILE: 'user',
  ERROR: 'error',
  SYSTEM_MANAGEMENT: 'system-management',
  DATA_MANAGEMENT: 'data-management',
  E_DATA_MANAGEMENT: 'e-data-management',
  ZONING_MANAGEMENT: 'zoning-management',
  CATEGORY: 'category',
  REPORT_FORM: 'report-form',
  REPORT_FORM_MANAGEMENT: 'report-form-management',
  STATISTIC: 'statistic',
  DATA_SHARING: 'data-sharing',
  SHARING: 'sharing',
  BUSINESS_PROCESS: 'major-handling',
  INDICATOR: 'indicators',
  BUSINESS_REPORT: 'business-report',
  DIGITIZED_RECORD: 'digitized-records',
  DIGITIZED_RECORD_FOR_CLUSTER: 'cluster',
  INSPECTION: 'inspection',
  INSPECTION_V2: 'inspection-v2',
  FIELD_SURVEY: 'field-survey',
  INTRODUCE: 'introduce',
  DASHBOARD: 'dashboard',
  COMPLAINT_MANAGEMENT: 'complaint-management',
  LEGAL_MANAGEMENT: 'legal-management',
  LETTER: 'letter-management',
  RECEIVING_CITIZENS: 'receiving-citizens',
  DENOUNCE_MANAGEMENT: 'denounce-management',
  VIOLATION: 'violation-management',
  PROMOTION_MANAGEMENT: 'promotion-management'
};
