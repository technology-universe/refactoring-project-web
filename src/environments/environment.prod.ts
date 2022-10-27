const hostname: string = 'https://10.70.123.107/api';
const hostNameOrigin: string = 'https://10.70.123.107';
const arcgisServerHost: string = 'https://vnptbinhduong.vn:6444';
export const environment = {
  production: true,
  HOST_NAME: hostname,
  HOST_NAME_ORIGIN: hostNameOrigin,
  BASE_HREF: '/dmit',
  SYSTEM_API_URL: hostname + '/doit-api-system/v1/',
  MAIN_API_URL: hostname + '/doit-api-main/v1/',
  CAT_API_URL: hostname + '/doit-api-cat/v1/',
  ITD_API_URL: hostname + '/doit-api-itd/v1/',
  ITP_API_URL: hostname + '/doit-api-itp/v1/',
  PB_API_URL: hostname + '/doit-api-pb/v1/',
  SURVEY_API_URL: hostname + '/doit-api-fieldsurveytool/v1/',
  NOTIFICATION_API_URL: hostname + '/doit-api-notification/v1/',
  API_LGSP: 'https://api.binhduong.gov.vn:8687/',
  REPORT_API_URL: hostname + '/doit-api-report/v1/',
  UPLOAD_FILE_API_URL: hostname + '/doit-api-system/v1/File/UploadNew/',
  DOWNLOAD_FILE_API_URL: hostname + '/doit-api-system/v1/File/DownloadNew/',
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
  GEOSERVER_WORK_SPACE_NAME: 'DOIT_DEMO',
  GEOSERVER_URL: hostNameOrigin + '/geoserver/',
  MAPPROXY_URL: hostNameOrigin + '/mapproxy/',
};
