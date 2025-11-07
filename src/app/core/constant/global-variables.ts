// globals.ts
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { CacheAll } from '../lib/cache';
import { CacheConst } from './AnyConstant';
import { getUserArea } from '../utils/user-params.util';

@Injectable()
export class GlobalVariables {
  public static provinceCode: string = decodeURIComponent(
    environment.PROVINCE_CODE
  );
  public static provinceName = () =>
    CacheAll.getCache(CacheConst.DOMAIN_NAME) ??
    decodeURIComponent(environment.PROVINCE_NAME);
  public static information = {
    name: decodeURIComponent(environment.INFORMATION.INFO_NAME),
    footer: decodeURIComponent(environment.INFORMATION.INFO_FOOTER_TITLE),
    address: decodeURIComponent(environment.INFORMATION.INFO_ADDRESS),
    email: decodeURIComponent(environment.INFORMATION.INFO_EMAIL),
    phone: decodeURIComponent(environment.INFORMATION.INFO_PHONE),
    logo: decodeURIComponent(environment.INFORMATION.INFO_LOGO),
    logoAlt: decodeURIComponent(environment.INFORMATION.INFO_LOGO_ALT),
    logoTransparent: decodeURIComponent(
      environment.INFORMATION.INFO_LOGO_TRANSPARENT
    ),
    sidebar: decodeURIComponent(environment.INFORMATION.INFO_SIDEBAR_TITLE),
  };
  public static translateJsonText = decodeURIComponent(
    environment.TRANSLATE_JSON_TEXT
  );
  public static WKT = decodeURIComponent(getUserArea()?.wkt ?? environment.WKT);
}
