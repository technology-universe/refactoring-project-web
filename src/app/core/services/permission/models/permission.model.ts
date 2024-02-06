import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

export class ObjClassModel {
    ​​​code: string;
    createdAt: string;
    funcModuleCode?: FuncModuleCode;
    hasPerm: number; ​​
    hasShape: number;  ​​
    iconUrl: string;  ​​
    id: string;​​
    layerUrl: string;  ​​
    name: string; ​​
    nameEn: string;  ​​
    shapeType: string;  ​​
    subCode: string;
}