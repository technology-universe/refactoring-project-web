import { Component, Input, OnInit } from '@angular/core';
import { inspectionReportApi, inspectionsByYear, inspectionsCountType } from '@app/pages/inspection-v2/shared/models/models';
import { StatisticService } from '@app/pages/inspection-v2/shared/services/statistic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'stats-tabs-count-inspection',
  templateUrl: './tabs-count-inspection.component.html',
  styleUrls: ['./tabs-count-inspection.component.scss']
})
export class TabsCountInspectionComponent implements OnInit {

//#region Input, Output
@Input()
get data(): inspectionReportApi[] { return this._data; }
    set data(data: inspectionReportApi[]) {
      
        if (data != null) {
          this._data = data;
          this.generateRowsValuesAndYear(this._data);
        }
        else{
            this._data = null;
            this.rowsValues = [];
        }
    }
//#endregion

 //#region variable
 private _data: inspectionReportApi[] = null;
 headerTitle:string[] = ["Năm", "Thanh tra hành chính", "Thanh tra chuyên ngành"];
 rowsValues: inspectionsByYear[] = [];
 years: any[] = [];

 scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
 //#endregion

  constructor(private statistictService: StatisticService) { }

  ngOnInit(): void {
  }

  //#region Method

  generateRowsValuesAndYear(data: inspectionReportApi[]){
    this.years = [...this.statistictService.getDistinctYears(data)];
    if(data !== null && data.length > 0){
      this.rowsValues = this.statistictService.transformInspectionData(data);
    }
    else{
      this.rowsValues = [];
    }
  }
  
// Tính tổng số lượng cho inspectionType
getTotalInspectionCount(type: string): number {
  return this.rowsValues.reduce((total, row) => {
      return total + this.getInspectionCount(row.inspectionsCountType, type);
  }, 0);
}

// Hỗ trợ lấy giá trị inspectionCount từ inspectionType
getInspectionCount(inspectionsCountType: inspectionsCountType[], type: string): number {
  const inspection = inspectionsCountType.find(item => item.inspectionType === type);
  return inspection ? inspection.inspectionCount : 0;
}

  //#endregion
}
