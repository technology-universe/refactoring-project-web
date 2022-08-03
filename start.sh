#!/bin/bash

mainFile="/app/vnptit.kv2.doit.web/main*.js"
# Update config file from ENV
if [ ! -z $WEB_HOST ]; then sed -i "s|const\ o=\"http.[^,]*\"|const o=\"$WEB_HOST\"|" $mainFile; fi
if [ ! -z $API_LGSP ]; then sed -i "s|API_LGSP:[^,]*|API_LGSP:\"$API_LGSP\"|" $mainFile; fi
if [ ! -z $ARCGIS_SERVER_URL ]; then sed -i "s|ARCGIS_SERVER_URL:[^,]*|ARCGIS_SERVER_URL:\"$ARCGIS_SERVER_URL\"|" $mainFile; fi
if [ ! -z $ARCGIS_SXD_URL ]; then sed -i "s|ARCGIS_SXD_URL:[^,]*|ARCGIS_SXD_URL:\"$ARCGIS_SXD_URL\"|" $mainFile; fi
if [ ! -z $MQTT ]; then sed -i "s|MQTT:{.[^}]*}|MQTT:$MQTT|" $mainFile; fi

# Start nginx
nginx -g "daemon off;"
