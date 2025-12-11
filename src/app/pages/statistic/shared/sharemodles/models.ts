import { StatisticTimeType } from '@app/shared/enums/statistic-time-type.enum';
import { ObjTypeModel } from '@app/shared/models/main.model';

export interface dataCreateApi {
  objClassCode: string;
  objClassSubCode: string;
  timeType: string | StatisticTimeType;
  year: number;
  quarter: number;
  month: number;
  fromDate: string;
  toDate: string;
  wardCode: string;
  criteriaCode: string;
  ColumnDate?: string;
}
export interface criteria {
  code: string;
  name: string;
  values: [
    {
      code: string;
      name: string;
    }
  ];
}

export interface dataChartTabs {
  name?: string;
  countRecord?: number;
}

export interface dataTable {
  dataChart: dataChartTabs[];
  data: any[];
}

export interface wardNames {
  name: string;
  id2: string;
  nameEn: string;
}

export interface layer {
  code?: string;
  name: string;
  nameEn?: string;
}

export interface statistic {
  layer: string;
  criterion: string;
  zoneWard?: string;
  name: string;
  datepicker: {
    start: string;
    end: string;
  };
}
export interface dataPBDoc {
  static: any;
  cri: string;
  type: string;
  title: string;
  data: {
    titleTemplate: string;
    structure: {
      times: [
        {
          code: string;
          name: string;
        }
      ];
      departments: [
        {
          code: string;
          name: string;
        }
      ];
      criteria: {
        code: string;
        name: string;
        values: [
          {
            code: string;
            name: string;
          }
        ];
      };
    };
    statistic: [
      {
        code: string;
        value: 0;
      }
    ];
  };
}
export interface statisticPBCert {
  sourceCode: ObjTypeModel;
  timeType: string;
  year: number;
  quarter: number;
  month: number;
  fromDate: string;
  toDate: string;
  departmentCode: string;
  criteriaCode: string;
  objClassCode: string;
  objClassSubCode: string;
  admstrProcedId?: string;
}
export interface statisticPBDoc {
  sourceCode: ObjTypeModel;
  timeType: string;
  year: number;
  quarter: number;
  month: number;
  fromDate: string;
  toDate: string;
  departmentCode: string;
  criteriaCode: string;
  admstrProcedCode: string;
  resultCode: string;
}

export interface listCri {
  name: string;
  code: string;
}
export interface ManagementFileReport {
  id: string;
  code: string;
  name: string;
  url: string;
  decription: string | null;
  requiredColumn: string;
  type: {
    code: string;
    name: string;
    objClass: string;
    id: string;
  };
  baseName: string;
}