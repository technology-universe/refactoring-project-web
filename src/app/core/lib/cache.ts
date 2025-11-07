import { CacheConst } from '../constant/AnyConstant';

const SYSTEM_CONFIG = {
  user_detail: null,
  user_id: null,
  user_area: null,
  user_feature: null,
  domain_id: null,
  domain_name: null,
  province_id: null,
  boundary_params: null,
  user_image_url: null,
  user_sessions: null,
  repass_mail: null,
  sidebar_collapsed: null,
  dictionary_fields: null,
  is_first: null,
  is_agree: null,
  is_agree_new: null,
};

export class CacheAll {

    public static COOKIE:number = 1;
    public static SESSION:number = 2;
    public static STORAGE:number = 3;

    public static map = new Map();

    public static getCookie(name: string) {
        if(CacheAll.isSystemConfigKey(name)){
            const value = CacheAll.getSystemConfig(name);
            return value;
        }

        let ca: Array<string> = document.cookie.split(';');
        let caLen: number = ca.length;
        let cookieName = `${name}=`;
        let c: string;
  
        for (let i: number = 0; i < caLen; i += 1) {
            c = ca[i].replace(/^\s+/g, '');
            if (c.indexOf(cookieName) == 0) {
                return c.substring(cookieName.length, c.length);
            }
        }

        if (name === CacheConst.USER_TOKEN) {
            CacheAll.clearSystemConfig();
        }
        
        return '';
    }
  
    public static deleteCookie(name) {
        if(CacheAll.isSystemConfigKey(name)){
            CacheAll.removeSystemConfig(name);
            return;
        }
        if (name === CacheConst.USER_TOKEN) {
            CacheAll.clearSystemConfig();
        }
        this.setCookie(name, '', -1);
    }
  
    public static setCookie(name: string, value: string, expiresTime: number, path: string = '/') {
        if(CacheAll.isSystemConfigKey(name)){
            CacheAll.setSystemConfig(name, value);
            return;
        }

        let expires:string = '';
        if (expiresTime != 0) {
            let d:Date = new Date();
            d.setTime(d.getTime() + expiresTime); //in ms
            expires = `expires=${d.toUTCString()}`;
        }
        let cpath:string = path ? `; path=${path}` : '';
        document.cookie = `${name}=${value}; ${expires}${cpath};`;
    }

    public static addCache(key:string, value:string,type:number=CacheAll.SESSION,expires:number=24*60*60*1000){
        switch (type) {
            case CacheAll.COOKIE:
                CacheAll.setCookie(key,value,expires);
                break;
            case CacheAll.SESSION:
                sessionStorage.setItem(key,value);
            break;
            case CacheAll.STORAGE:
                    localStorage.setItem(key,value);
                break;
            default:

                break;
        }
    }

    public static getCache(key:string,storage:number=1000):string{
        switch (storage) {
            case CacheAll.COOKIE:
                return CacheAll.getCookie(key);

            case CacheAll.SESSION:
                return sessionStorage.getItem(key);
            
            case CacheAll.STORAGE:
                return localStorage.getItem(key);
            
            default :
                let data:string = sessionStorage.getItem(key);
                if(!data || data ===''){
                    data = localStorage.getItem(key);
                    if(!data || data ===''){
                        data = CacheAll.getCookie(key);
                    }
                }
                return data;
        }
        
    }

    public static deleteCache(key,storage:number=1000){
        switch (storage) {
            case CacheAll.COOKIE:
                CacheAll.deleteCookie(key);
                 break;
            case CacheAll.SESSION:
                 sessionStorage.removeItem(key);
                 break;
            case CacheAll.STORAGE:
                 localStorage.removeItem(key);
                 break;

            default:
                sessionStorage.removeItem(key);
                localStorage.removeItem(key);
                CacheAll.deleteCookie(key);
                
        }
    }

    public static getSystemConfig(key: string) {
        const value = SYSTEM_CONFIG[key] ?? localStorage.getItem(key);
        return value;
    }

    public static setSystemConfig(key: string, value: any) {
        SYSTEM_CONFIG[key] = value;
        localStorage.setItem(key, value);
    }

    public static removeSystemConfig(key: string) {
        SYSTEM_CONFIG[key] = null;
        localStorage.removeItem(key);
    }

    public static clearSystemConfig() {
        SYSTEM_CONFIG.user_detail = null;
        SYSTEM_CONFIG.user_id = null;
        SYSTEM_CONFIG.user_area = null;
        SYSTEM_CONFIG.user_feature = null;
        SYSTEM_CONFIG.domain_id = null;
        SYSTEM_CONFIG.domain_name = null;
        SYSTEM_CONFIG.province_id = null;
        SYSTEM_CONFIG.boundary_params = null;
        SYSTEM_CONFIG.user_image_url = null;
        SYSTEM_CONFIG.user_sessions = null;
        SYSTEM_CONFIG.repass_mail = null;
        SYSTEM_CONFIG.sidebar_collapsed = null;
        SYSTEM_CONFIG.dictionary_fields = null;
        SYSTEM_CONFIG.is_first = null;
        SYSTEM_CONFIG.is_agree = null;
        SYSTEM_CONFIG.is_agree_new = null;
        localStorage.clear();
    }

    public static isSystemConfigKey(key: string): boolean {
        return Object.prototype.hasOwnProperty.call(SYSTEM_CONFIG, key);
    }
}

export class Cache {
    public static deleteCacheUser(){
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("selectedProjectId");
    }

    public static clearCache(item){
        localStorage.removeItem(item);
    }

    public static cache(key, value){
        localStorage.setItem(key, value);
    }

    public static getCache(key){
        return localStorage.getItem(key);
    }
    
    public static setCacheWithExpiry(key, value, ttl) {
        const now = new Date()
        const item = {
            value: value,
            expiry: now.getTime() + ttl,
        }
        window.localStorage.setItem(key, JSON.stringify(item))
    }

    public static getCacheWithExpiry(key) {
        const itemStr = localStorage.getItem(key)

        if (!itemStr) {
            return null
        }
        const item = JSON.parse(itemStr)
        const now = new Date()

        if (now.getTime() > item.expiry) {
            localStorage.removeItem(key)
            return null
        }
        return item.value
    }
}

