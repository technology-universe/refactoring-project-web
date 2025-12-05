import { CacheConst } from '../constant/AnyConstant';
import { CacheAll } from '../lib/cache';

export const appendQueryParamsToUrl = (
  originalUrl: string,
  queryParams: { [key: string]: string }
) => {
  try {
    const url = new URL(originalUrl);
    const params = url.searchParams;
    Object.entries(queryParams).forEach(([k, v]) => {
      params.append(k, v);
    });
    return url.toString();
  } catch (error) {
    return originalUrl;
  }
};

export const appendTokenToUrl = (originalUrl: string) => {
  return appendQueryParamsToUrl(originalUrl, {
    token: CacheAll.getCookie(CacheConst.USER_TOKEN),
  });
};
