#!/bin/bash

mainFile="/app/main*.js"
# Update config file from ENV
NS_BASE_HREF=$(echo $BASE_HREF | sed 's/\/$//g')
if [ ! -z $BASE_HREF ]; then sed -i "s|BASE_HREF:[^,]*|BASE_HREF:\"$BASE_HREF\"|" $mainFile; fi
if [ ! -z $BASE_HREF ]; then sed -i "s|<base href=\".*\">|<base href=\"$NS_BASE_HREF/\">|g" index.html; fi

# Find const in main js
char=$(grep -Eo ';const\ [a-zA-Z]+="https' $mainFile | grep -Eo '[a-zA-Z]+=' | cut -d'=' -f1 | tail -1)
if [ -z $char ]; then char="r"; fi
if [ ! -z $WEB_HOST ]; then sed -i "s|const\ $char=\"http.[^,]*\"|const $char=\"$WEB_HOST\"|" $mainFile; fi
if [ ! -z $API_LGSP ]; then sed -i "s|API_LGSP:[^,]*|API_LGSP:\"$API_LGSP\"|" $mainFile; fi
if [ ! -z $ARCGIS_SERVER_URL ]; then sed -i "s|ARCGIS_SERVER_URL:[^,]*|ARCGIS_SERVER_URL:\"$ARCGIS_SERVER_URL\"|" $mainFile; fi
if [ ! -z $ARCGIS_SXD_URL ]; then sed -i "s|ARCGIS_SXD_URL:[^,]*|ARCGIS_SXD_URL:\"$ARCGIS_SXD_URL\"|" $mainFile; fi
if [ ! -z $MQTT ]; then sed -i "s|MQTT:{.[^}]*}|MQTT:$MQTT|" $mainFile; fi

if [ ! -z $PROJCS ]; then sed -i "s|PROJCS:{.[^}]*}|PROJCS:$PROJCS|" $mainFile; fi
if [ ! -z $ANDROID_URL ]; then sed -i "s|ANDROID_URL:[^}|,]*|ANDROID_URL:\"$ANDROID_URL\"|" $mainFile; fi
if [ ! -z $IOS_URL ]; then sed -i "s|IOS_URL:[^}|,]*|IOS_URL:\"$IOS_URL\"|" $mainFile; fi
if [ ! -z $GEOSERVER_URL ]; then sed -i "s|GEOSERVER_URL:[^,|^}]*|GEOSERVER_URL:\"$GEOSERVER_URL\"|" $mainFile; fi
if [ ! -z $MAPPROXY_URL ]; then sed -i "s|MAPPROXY_URL:[^,|^}]*|MAPPROXY_URL:\"$MAPPROXY_URL\"|" $mainFile; fi
if [ ! -z $GEOSERVER_WMTS_CAPABILITIES ]; then sed -i "s|GEOSERVER_WMTS_CAPABILITIES:[^,|^}]*|GEOSERVER_WMTS_CAPABILITIES:\"$GEOSERVER_WMTS_CAPABILITIES\"|" $mainFile; fi
if [ ! -z $MAPPROXY_WMTS_CAPABILITIES ]; then sed -i "s|MAPPROXY_WMTS_CAPABILITIES:[^,|^}]*|MAPPROXY_WMTS_CAPABILITIES:\"$MAPPROXY_WMTS_CAPABILITIES\"|" $mainFile; fi
if [ ! -z $ARCGIS_WMTS_CAPABILITIES ]; then sed -i "s|ARCGIS_WMTS_CAPABILITIES:[^,|^}]*|ARCGIS_WMTS_CAPABILITIES:\"$ARCGIS_WMTS_CAPABILITIES\"|" $mainFile; fi
if [ ! -z $GEOSERVER_WORK_SPACE_NAME ]; then sed -i "s|GEOSERVER_WORK_SPACE_NAME:[^,|^}]*|GEOSERVER_WORK_SPACE_NAME:\"$GEOSERVER_WORK_SPACE_NAME\"|" $mainFile; fi
if [ ! -z $SRID ]; then sed -i "s|SRID:[^,|^}]*|SRID:\"$SRID\"|" $mainFile; fi
if [ ! -z $CENTER_COORDINATES ]; then sed -i "s|CENTER_COORDINATES:[^,|^}]*|CENTER_COORDINATES:\"$CENTER_COORDINATES\"|" $mainFile; fi
if [ ! -z $DEFAULT_ZOOM ]; then sed -i "s|DEFAULT_ZOOM:[^,|^}]*|DEFAULT_ZOOM:\"$DEFAULT_ZOOM\"|" $mainFile; fi
if [ ! -z $MIN_ZOOM ]; then sed -i "s|MIN_ZOOM:[^,|^}]*|MIN_ZOOM:\"$MIN_ZOOM\"|" $mainFile; fi
if [ ! -z $MAX_ZOOM ]; then sed -i "s|MAX_ZOOM:[^,|^}]*|MAX_ZOOM:\"$MAX_ZOOM\"|" $mainFile; fi
if [ ! -z $MIN_RESOLUTION ]; then sed -i "s|MIN_RESOLUTION:[^,|^}]*|MIN_RESOLUTION:\"$MIN_RESOLUTION\"|" $mainFile; fi
if [ ! -z $MAX_RESOLUTION ]; then sed -i "s|MAX_RESOLUTION:[^,|^}]*|MAX_RESOLUTION:\"$MAX_RESOLUTION\"|" $mainFile; fi
if [ ! -z $DEFAULT_DISTANCE_CLUSTER ]; then sed -i "s|DEFAULT_DISTANCE_CLUSTER:[^,|^}]*|DEFAULT_DISTANCE_CLUSTER:\"$DEFAULT_DISTANCE_CLUSTER\"|" $mainFile; fi
if [ ! -z $DEFAULT_ZOOM_RESOLUTION ]; then sed -i "s|DEFAULT_ZOOM_RESOLUTION:[^,|^}]*|DEFAULT_ZOOM_RESOLUTION:\"$DEFAULT_ZOOM_RESOLUTION\"|" $mainFile; fi
if [ ! -z $CUSTOM_GRID ]; then sed -i "s|CUSTOM_GRID:[^,|^}]*|CUSTOM_GRID:\"$CUSTOM_GRID\"|" $mainFile; fi
if [ ! -z $ENVIRONMENT_TYPE ]; then sed -i "s|ENVIRONMENT_TYPE:[^,|^}]*|ENVIRONMENT_TYPE:\"$ENVIRONMENT_TYPE\"|" $mainFile; fi
if [ ! -z $WEBSITE_TITLE ]; then sed -i "s|WEBSITE_TITLE:[^,|^}]*|WEBSITE_TITLE:\"$WEBSITE_TITLE\"|" $mainFile; fi
if [ ! -z $PROVINCE_CODE ]; then sed -i "s|PROVINCE_CODE:[^,|^}]*|PROVINCE_CODE:\"$PROVINCE_CODE\"|" $mainFile; fi
if [ ! -z $PROVINCE_NAME ]; then sed -i "s|PROVINCE_NAME:[^,|^}]*|PROVINCE_NAME:\"$PROVINCE_NAME\"|" $mainFile; fi
if [ ! -z $DISTRICT_LAYER ]; then sed -i "s|DISTRICT_LAYER:[^,|^}]*|DISTRICT_LAYER:\"$DISTRICT_LAYER\"|" $mainFile; fi
if [ ! -z $WARD_LAYER ]; then sed -i "s|WARD_LAYER:[^,|^}]*|WARD_LAYER:\"$WARD_LAYER\"|" $mainFile; fi
if [ ! -z $REGION_LAYER ]; then sed -i "s|REGION_LAYER:[^,|^}]*|REGION_LAYER:\"$REGION_LAYER\"|" $mainFile; fi
if [ ! -z $INFO_NAME ]; then sed -i "s|INFO_NAME:[^}|,]*|INFO_NAME:\"$INFO_NAME\"|" $mainFile; fi
if [ ! -z $INFO_FOOTER_TITLE ]; then sed -i "s|INFO_FOOTER_TITLE:[^}|,]*|INFO_FOOTER_TITLE:\"$INFO_FOOTER_TITLE\"|" $mainFile; fi
if [ ! -z $INFO_ADDRESS ]; then sed -i "s|INFO_ADDRESS:[^}|,]*|INFO_ADDRESS:\"$INFO_ADDRESS\"|" $mainFile; fi
if [ ! -z $INFO_EMAIL ]; then sed -i "s|INFO_EMAIL:[^}|,]*|INFO_EMAIL:\"$INFO_EMAIL\"|" $mainFile; fi
if [ ! -z $INFO_PHONE ]; then sed -i "s|INFO_PHONE:[^}|,]*|INFO_PHONE:\"$INFO_PHONE\"|" $mainFile; fi
if [ ! -z $INFO_LOGO ]; then sed -i "s|INFO_LOGO:[^}|,]*|INFO_LOGO:\"$INFO_LOGO\"|" $mainFile; fi
if [ ! -z $INFO_LOGO_ALT ]; then sed -i "s|INFO_LOGO_ALT:[^}|,]*|INFO_LOGO_ALT:\"$INFO_LOGO_ALT\"|" $mainFile; fi
if [ ! -z $INFO_LOGO_TRANSPARENT ]; then sed -i "s|INFO_LOGO_TRANSPARENT:[^}|,]*|INFO_LOGO_TRANSPARENT:\"$INFO_LOGO_TRANSPARENT\"|" $mainFile; fi
if [ ! -z $INFO_SIDEBAR_TITLE ]; then sed -i "s|INFO_SIDEBAR_TITLE:[^}|,]*|INFO_SIDEBAR_TITLE:\"$INFO_SIDEBAR_TITLE\"|" $mainFile; fi
if [ ! -z $TRANSLATE_JSON_TEXT ]; then sed -i "s|TRANSLATE_JSON_TEXT:[^,|^}]*|TRANSLATE_JSON_TEXT:\"$TRANSLATE_JSON_TEXT\"|" $mainFile; fi
if [ ! -z $VERSION ]; then sed -i "s|VERSION:[^,|^}]*|VERSION:\"$VERSION\"|" $mainFile; fi
if [ ! -z $HOME_PAGE ]; then sed -i "s|HOME_PAGE:[^,|^}]*|HOME_PAGE:\"$HOME_PAGE\"|" $mainFile; fi
if [ ! -z $ENT_HOME_PAGE ]; then sed -i "s|ENT_HOME_PAGE:[^,|^}]*|ENT_HOME_PAGE:\"$ENT_HOME_PAGE\"|" $mainFile; fi
if [ ! -z $LOGIN_BUTTON_TITLE ]; then sed -i "s|LOGIN_BUTTON_TITLE:[^,|^}]*|LOGIN_BUTTON_TITLE:\"$LOGIN_BUTTON_TITLE\"|" $mainFile; fi
if [ ! -z $LOGIN_SSO_URL ]; then sed -i "s|LOGIN_SSO_URL:[^,|^}]*|LOGIN_SSO_URL:\"$LOGIN_SSO_URL\"|" $mainFile; fi
if [ ! -z $LOGOUT_SSO_URL ]; then sed -i "s|LOGOUT_SSO_URL:[^,|^}]*|LOGOUT_SSO_URL:\"$LOGOUT_SSO_URL\"|" $mainFile; fi
if [ ! -z $WKT ]; then sed -i "s|WKT:[^,|^}]*|WKT:\"$WKT\"|" $mainFile; fi

# Start nginx
nginx -g "daemon off;"
