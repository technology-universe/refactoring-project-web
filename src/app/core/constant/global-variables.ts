// globals.ts
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

@Injectable()
export class GlobalVariables {
  public static provinceCode: string = environment.PROVINCE_CODE;
  public static provinceName: string = environment.PROVINCE_NAME;
}
