import { ProvinceCode } from '@app/shared/enums/province-code.enum';
import { environment } from '@env/environment';

export const isHDG = environment.PROVINCE_CODE === ProvinceCode.HDG;
export const isGLI = environment.PROVINCE_CODE === ProvinceCode.GLI;
export const isLDG = environment.PROVINCE_CODE === ProvinceCode.LDG;
export const isBDG = environment.PROVINCE_CODE === ProvinceCode.BDG;
export const isVTU = environment.PROVINCE_CODE === ProvinceCode.VTU;
export const isSTG = environment.PROVINCE_CODE === ProvinceCode.STG;
export const isBNH = environment.PROVINCE_CODE === ProvinceCode.BNH;
export const isHGI = environment.PROVINCE_CODE === ProvinceCode.HGI;