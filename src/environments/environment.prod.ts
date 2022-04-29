const hostname: string = "http://localhost";
const arcgisServerHost: string = "https://localhost";
export const environment = {
  production: false,
  SYSTEM_API_URL: hostname + '/doit-api-system/v1/',
  MAIN_API_URL: hostname + '/doit-api-main/v1/',
  SURVEY_API_URL: hostname + '/doit-api-fieldsurveytool/v1/',
  NOTIFICATION_API_URL: hostname + '/doit-api-notification/v1/',
  API_LGSP: 'myurl/',
  REPORT_API_URL: hostname + '/doit-api-report/v1/',
  ARCGIS_SERVER_URL: arcgisServerHost + '/arcgis/rest/services',
  ARCGIS_SXD_URL: 'myurl',
  MQTT: {
		SERVER: 'localhost',
		PROTOCOL: 'ws',
		PORT: 8083
	},
  VERSION: 'v1.0.24'
};
