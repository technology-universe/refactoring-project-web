const hostname: string = "http://113.161.160.168:7444";
const arcgisServerHost: string = "https://vnptbinhduong.vn:6444";
export const environment = {
  production: false,
  // SYSTEM_API_URL: 'http://113.161.160.168:9977/',
  // MAIN_API_URL: 'http://113.161.160.168:9978/',
  // NOTIFICATION_API_URL: 'http://113.161.160.168:9981/',
  // API_LGSP: 'https://api.binhduong.gov.vn:8687/',
  // REPORT_API_URL: 'http://113.161.160.168:9979/',
  SYSTEM_API_URL: hostname + '/doit-api-system/v1/',
  MAIN_API_URL: hostname + '/doit-api-main/v1/',
  SURVEY_API_URL: hostname + '/doit-api-fieldsurveytool/v1/',
  NOTIFICATION_API_URL: hostname + '/doit-api-notification/v1/',
  API_LGSP: 'https://api.binhduong.gov.vn:8687/',
  REPORT_API_URL: hostname + '/doit-api-report/v1/',
  FST_API_URL: hostname + '/doit-api-fieldsurveytool/v1/',
  ARCGIS_SERVER_URL: arcgisServerHost + '/arcgis/rest/services',
  ARCGIS_SXD_URL: 'http://gisxd.binhduong.gov.vn:81',
  MQTT: {
		SERVER: '113.161.160.168',
		PROTOCOL: 'ws',
		PORT: 8083
	},
  VERSION: 'v1.0.24'
};
