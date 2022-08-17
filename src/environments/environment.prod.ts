// const hostname: string = "https://ct.binhduong.gov.vn";
// const arcgisServerHost: string = "https://ct.binhduong.gov.vn:6443";
const hostname: string = 'https://10.70.123.107';
const arcgisServerHost: string = 'https://vnptbinhduong.vn:6444';
// const arcgisServerHost: string = "https://ct.binhduong.gov.vn";
export const environment = {
  production: true,
  SYSTEM_API_URL: hostname + '/doit-api-system/v1/',
  MAIN_API_URL: hostname + '/doit-api-main/v1/',
  SURVEY_API_URL: hostname + '/doit-api-fieldsurveytool/v1/',
  NOTIFICATION_API_URL: hostname + '/doit-api-notification/v1/',
  API_LGSP: 'https://api.binhduong.gov.vn:8687/',
  REPORT_API_URL: hostname + '/doit-api-report/v1/',
  ARCGIS_SERVER_URL: arcgisServerHost + '/arcgis/rest/services',
  ARCGIS_SXD_URL: 'http://gisxd.binhduong.gov.vn:81',
  MQTT: {
		SERVER: '113.161.160.168',
		PROTOCOL: 'ws',
		PORT: 8083
	},
  VERSION: 'v1.0.25',
  PROJCS: {
    NAME: "BINHDUONG_VN2000",
    CENTRAL_MERIDIAN: 105.75
  },
  DOWNLOAD_APP: {
    ANDROID_URL: 'https://demo-digitalization.vnptit.vn/appdownload/doit-release/DOIT_RELEASE.apk',
    IOS_URL: 'https://demo-digitalization.vnptit.vn/appdownload/doit-release/DOIT_RELEASE.plist'
  },
  GEOSERVER_WMS_API_URL: 'https://10.70.123.107/geoserver/DOIT_DEV/wms',
  GEOSERVER_OWS_API_URL: 'https://10.70.123.107/geoserver/DOIT_DEV/ows',
  MAPPROXY_WMTS_CAPABILITIES: 'http://10.70.123.107:8011/wmts/1.0.0/WMTSCapabilities.xml',
};


// const hostname: string = "http://localhost";
// const arcgisServerHost: string = "https://localhost";
// export const environment = {
//   production: false,
//   SYSTEM_API_URL: hostname + '/doit-api-system/v1/',
//   MAIN_API_URL: hostname + '/doit-api-main/v1/',
//   SURVEY_API_URL: hostname + '/doit-api-fieldsurveytool/v1/',
//   NOTIFICATION_API_URL: hostname + '/doit-api-notification/v1/',
//   API_LGSP: 'myurl/',
//   REPORT_API_URL: hostname + '/doit-api-report/v1/',
//   ARCGIS_SERVER_URL: arcgisServerHost + '/arcgis/rest/services',
//   ARCGIS_SXD_URL: 'myurl',
//   MQTT: {
// 		SERVER: 'localhost',
// 		PROTOCOL: 'ws',
// 		PORT: 8083
// 	},
//   VERSION: 'v1.0.24'
// };
