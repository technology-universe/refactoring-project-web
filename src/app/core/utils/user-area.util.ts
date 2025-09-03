import { CacheConst } from '../constant/AnyConstant';
import { CacheAll } from '../lib/cache';

export const getUserArea = () => {
  try {
    return JSON.parse(CacheAll.getCookie(CacheConst.USER_AREA));
  } catch (error) {
    return;
  }
};
