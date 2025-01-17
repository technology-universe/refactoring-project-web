import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import * as _moment from 'moment';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { ApiReturnModel, DateTimeModel } from '@shared/models/global.model';
import { ReportSaveModalComponent } from '../report-save-modal/report-save-modal.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';

import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { Injectable } from '@angular/core';
import { StatisticService } from '../../shared/services/statistic.service';
import { dataCreateApi, inspectionField, inspectionReportApi, inspectionReportTargetDetail, inspectionReportTitle, layer } from '../../shared/models/models';
import * as ExcelJS from 'exceljs';
import * as fs from 'file-saver';

const moment = _moment;
function padNumber(value: number | null) {
    if (!isNaN(value) && value !== null) {
        return `${value}`.slice(-4);
    } else {
        return '';
    }
}

@Injectable()
export class NgbDateCustomParserFormatter extends NgbDateParserFormatter {
    parse(value: string): NgbDateStruct | null {
        if (value) {
            const dateParts = value.trim().split('-');

            let dateObj: NgbDateStruct = { day: <any>null, month: <any>null, year: <any>null }
            const dateLabels = Object.keys(dateObj);

            dateParts.forEach((datePart, idx) => {
                dateObj[dateLabels[idx]] = parseInt(datePart, 10) || <any>null;
            });
            return dateObj;
        }
        return null;
    }

    format(date: NgbDateStruct | null): string {
        return date ?
            `${padNumber(date.day)}/${padNumber(date.month)}/${padNumber(date.year)}` :
            '';
    }
}


@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
    //#region Input, Output

    @Output() onClose = new EventEmitter<object>();
    @ViewChild(ReportSaveModalComponent) saveReportModal;
    @ViewChild(SelectboxWSearchComponent) _selectbox;
    @ViewChild('statisticInspectionField') _selectboxField: SelectboxWSearchComponent;

    //#endregion

    //#region Constant

    readonly SELECTBOX_TITLE: string = "search-widget-selectbox_title";

    //#endregion

    //#region Variable

    formatdate = 'DD/MM/YYYY';
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    actionFormGroup: FormGroup;
    districtName: any;

    wardNames: any;
    field: inspectionField[];
    data: dataCreateApi;
    years: any[] = [];
    inspectionTypeList: any[] = [
        {
            code: 1,
            name: "Thanh tra chuyên ngành"
        },
        {
            code: 2,
            name: "Thanh tra hành chính"
        }
    ];

    selectionStatisticCode: number = 1;
    statisticTypeList: any[] = [
        {
            code: 1,
            name: "Đối tượng thanh tra theo năm"
        },
        {
            code: 2,
            name: "Cuộc thanh tra theo năm"
        }
    ];

    selected: any;
    selectboxTitle: string = "search-widget-selectbox_title";
    dataStatistic: any = null;
    monthsOfYear = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    quartersOfYear: DateTimeModel[] = [];
    listCriterion: [];
    selectionDataId: string = null;
    selectionDataSub: string = null;
    // selectionCriterionId: string = null;
    selectionInspectionTypeCode: number = 1;
    statisticByTimeId: string = 'Year';
    selectionFromDate: string = null;
    selectionToDate: string = null;
    selectionMonth: number = null;
    selectionQuarter: number = null;
    selectionYear: number = null;
    selectionDistrict: string = null;
    selectionWard: string = null;
    selectionWards: string = null;

    serkey: string = "";
    timeSatistic: any;
    areaSatistic: any;
    critrrionSatistic: any;
    showOrHiden: boolean;
    isShowInspectionReport: boolean = false;
    dataExportReport: inspectionReportApi [];
    dataInspectionReportTitle: inspectionReportTitle[];
    validAll: boolean = false;
    isStatisticInspection: boolean = false;
    validFrom = {
        require: false,
        format: false
    }
    validTo = {
        require: false,
        format: false
    }
    showZone: boolean = true;

    isHiddenEditorWidget: boolean = true;

    //#endregion

    //#region Constructor

    constructor(
        private statistictService: StatisticService,
        public activatedRoute: ActivatedRoute,
        public routerService: Router,
        public translate: TranslateService,
        public baseService: BasicService,
        public layerListService: LayerListService,
        public toast: ToastrService,
        private authService: AuthService,
    ) { }

    //#endregion

    //#region Lifecycle Hook

    ngOnInit(): void {
        this.showOrHiden = false;
        this.years = this.getyear();
        this.loadListField();
        this.loadInspectionReportTitle();
        this.dataStatistic = null;
    }


    ngDoCheck() {
        if (moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
            this.validFrom.format = false;
        }

        if (moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
            this.validTo.format = false;
        }
        if (this.selectionFromDate != null && this.selectionFromDate != '') {
            this.validFrom.require = false;

        }
        if (this.selectionToDate != null && this.selectionToDate != '') {
            this.validTo.require = false;

        }
        if (this.selectionFromDate <= this.selectionToDate) {
            this.validAll = false;
        }
    }

    //#endregion

    //#region Data

    loadInspectionReportTitle(){
        this.dataInspectionReportTitle = [
            {
              numberOrder: 1,
              name: '- Số cuộc',
              inspectionType: 1
            },
            {
              numberOrder: 2,
              name: '+ Kế hoạch',
              inspectionType: 1
            },
            {
              numberOrder: 3,
              name: '+ Đột xuất',
              inspectionType: 1
            },
            {
              numberOrder: 4,
              name: '- Số đối tượng được thanh tra',
              inspectionType: 1
            },
            {
              numberOrder: 5,
              name: '+ Lĩnh vực',
              inspectionType: 1
            },
            {
                numberOrder: 6,
                name: '+ Địa chỉ',
                inspectionType: 1
              },
            {
                numberOrder: 7,
                name: '- Kết quả thanh tra',
                inspectionType: 2,
            },
            {
                numberOrder: 8,
                name: '- Có lập biên bản vi phạm hành chính',
                inspectionType: 2
            }
          ];
    }

    loadListField() {
        this.statistictService.getListInspectionField().subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.field = result.data;
                this.field.unshift({
                    code: "all",
                    name: "Tất cả"
                });
                this._selectboxField.selectedRow(this.field[0]);
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    callApi(data) {
        let inspectionTypeCode;
        if (data.inspectionType === 1) { // Thành tra chuyên ngành
            inspectionTypeCode = "SPECIALIZATION"
        }
        if (data.inspectionType === 2) { // Thanh tra hành chính
            inspectionTypeCode = "ADMINISTRATIVE"
        }
        this.statistictService.getInspectionStatistic(data.fieldCode, this.statisticByTimeId, this.selectionYear.toString(), inspectionTypeCode, this.selectionStatisticCode.toString()).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.data = data;

                this.dataStatistic = {
                    dataStatistic: result.data,
                    dataAPI: data
                }

                console.log("🚀 ~ MainComponent ~ this.statistictService.getInspectionStatistic ~ this.dataStatistic:", this.dataStatistic)


                this.toast.success(this.translate.instant("statistic_success"));
                this.showOrHiden = true;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);

            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    //#endregion

    //#region Event

    onModelChangeForm($event) {
        if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
            this.validFrom.format = true;
        }
    }

    onModelChangeTo($event) {
        if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
            this.validTo.format = true;
        }
    }

    saveStatistic(e) {
        let name = e.trim();
        name = name.replace(/\s+/g, ' ')
        let data = {
            name: name,
            data: this.data
        }
        this.statistictService.saveReportCtrol(data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {

                this.toast.success(this.translate.instant("statistic_save_report_success"));
                this.saveReportModal.close();

            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    onChangeRangeByTime($event) {
        this.statisticByTimeId = $event.target.value;
        this.selectionYear = null;
    }

    onSelectField($event) {
        this.selectionDataId = $event.data.code;
        this.selectionDataSub = $event.data.subCode;
        this.showZone = true;
        this.statisticByTimeId = 'Year';
        this.selectionInspectionTypeCode = 1;
        this.data = null;
        this.dataStatistic = null;
        this.showOrHiden = false;
    }

    onChangeStatisticType($event) {
        this.selectionStatisticCode = parseInt($event.target.value);
        this.isShowInspectionReport = this.selectionStatisticCode == 2 ? true : false;
        if(this.selectionStatisticCode == 1){
            this.resetStatistic();
        }
    }

    onChangeInspectionType($event) {
        this.selectionInspectionTypeCode = parseInt($event.target.value);
        this.selectionDataId = "all";
    }

    onChangeYear($event) {
        let selectYear = $event.target.value;
        if (selectYear == 'null') { this.selectionYear = 0 }
        else { this.selectionYear = $event.target.value; }
    }
    //#endregion

    //#region Method

    async exportReportExcel(){
        await this.staticInspection();
        
        if(this.dataExportReport !== null && this.dataExportReport !== undefined){
           try {
            const headers = [...this.getDistinctYears(this.dataExportReport)]; // Hàm này sẽ trả về một mảng các năm duy nhất.
            const districts = [...this.getUniqueDistricts(this.dataExportReport)];// Hàm này sẽ trả về một mảng các huyện duy nhất.
            const fieldList = [...this.getUniqueFields(this.dataExportReport)];// Hàm này sẽ trả về một mảng các lĩnh vực duy nhất.
            
            let wb = new ExcelJS.Workbook();
            let worksheet = wb.addWorksheet('sheet 1');
            const ws_data = [];

            // Thêm  header
            const headerArray = ['STT','Nội dung','Số liệu theo chu kỳ'];
            worksheet.addRow(headerArray);
            worksheet.addRow(['','',...headers, 'Tổng cộng']);
            
            for (let i = 0; i < 14; i++){
                if(i == 0){
                    // trừ 2 dòng đầu tiên và i = 0 => cộng 3
                    worksheet.getRow(i + 3).getCell(1).value = "1.";
                    worksheet.getRow(i + 3).getCell(2).value = "Thanh tra chuyên ngành";
                }
                if(i < 6){

                    // Ghi dữ liệu động lĩnh vực
                    if(i==4){
                        worksheet.getRow(i + 4).getCell(2).value = this.getReportTitleByOrderNumber(i + 1);
                        fieldList.forEach((element,index) => {
                            // index = 0 => Cộng 4 + 1 = 5
                            worksheet.getRow(i + 5 + index).getCell(2).value = element;
                        });

                        // Ghi dữ liệu cho trường lĩnh vực
                        this.dataExportReport.forEach(item => {
                            const { year, reportFieldDetail } = item;
                            reportFieldDetail.forEach(detail => {
                            const rowIndex = fieldList.indexOf(detail.fieldName) + 2;
                            const colIndex = headers.indexOf(year) + 3;
                            worksheet.getRow(rowIndex + 7).getCell(colIndex).value = detail.countField;
                            });
                        });

                        // Thêm tổng dữ liệu cho trường lĩnh vực
                        for (let rowIndex = 9; rowIndex < 9 + fieldList.length; rowIndex++) {
                            let totalForRow = 0;
                            for (let colIndex = 3; colIndex < 3 + headers.length; colIndex++) {
                            const cellValue = worksheet.getRow(rowIndex).getCell(colIndex).value;
                            if (typeof cellValue === 'number') {
                                totalForRow += cellValue;
                            }
                            }
                            worksheet.getRow(rowIndex).getCell(3 + headers.length).value = totalForRow;
                        }
                    }
                    else{
                        
                        // Ghi dữ liệu động địa chỉ
                        if(i == 5){
                            worksheet.getRow(i + 4 + fieldList.length).getCell(2).value = this.getReportTitleByOrderNumber(i + 1);
                            districts.forEach((element,index) => {
                                // index = 0 => Cộng 4 + 1 = 5
                                worksheet.getRow(i + 5 + index + fieldList.length).getCell(2).value = element;
                            });
    
                            // Ghi dữ liệu cho trường địa chỉ
                            this.dataExportReport.forEach(item => {
                                const { year, reportTargetDetail } = item;
                                reportTargetDetail.forEach(detail => {
                                const rowIndex = districts.indexOf(detail.district) + 2;
                                const colIndex = headers.indexOf(year) + 3;
                                worksheet.getRow(rowIndex + 8 + fieldList.length).getCell(colIndex).value = detail.countTarget;
                                });
                            });
    
                            // Thêm tổng dữ liệu cho trường địa chỉ
                            for (let rowIndex = 10 + fieldList.length; rowIndex < 10 + districts.length + fieldList.length; rowIndex++) {
                                let totalForRow = 0;
                                for (let colIndex = 3; colIndex < 3 + headers.length; colIndex++) {
                                const cellValue = worksheet.getRow(rowIndex).getCell(colIndex).value;
                                if (typeof cellValue === 'number') {
                                    totalForRow += cellValue;
                                }
                                }
                                worksheet.getRow(rowIndex).getCell(3 + headers.length).value = totalForRow;
                            }
    
                        }
                        else{
                            worksheet.getRow(i + 4).getCell(2).value = this.getReportTitleByOrderNumber(i + 1);
                        }
                    }
                    
                    
                }
                else if(i < 8){
                    worksheet.getRow(i + 4 + districts.length + fieldList.length).getCell(2).value = this.getReportTitleByOrderNumber(i + 1);
                    if(i == 7){
                        worksheet.getRow(i + 5 + districts.length + fieldList.length).getCell(1).value = "2.";
                        worksheet.getRow(i + 5 + districts.length + fieldList.length).getCell(2).value = "Thanh tra hành chính";
                    }
                }
                else{
                    if(i < 12){
                        worksheet.getRow(i + 5 + districts.length + fieldList.length).getCell(2).value = this.getReportTitleByOrderNumber(i - 7);
                    }
                    else{ 
                        // Bỏ lĩnh vực và địa chỉ
                        worksheet.getRow(i + 5 + districts.length + fieldList.length).getCell(2).value = this.getReportTitleByOrderNumber(i - 5);
                    }
                }
                
            }

            // Thêm dữ liệu tổng cho row
            const getTotalByRow = (rowIndex: number) => {
                let total = 0;
                headers.forEach((year, index) => {
                  const cellValue = worksheet.getRow(rowIndex).getCell(index + 3).value;
                  if (typeof cellValue === 'number') {
                    total += cellValue;
                  }
                });
                return total;
              };
            
            // Thêm dữ liệu cho từng row
            const writeData = (rowIndex, data) => {
                headers.forEach((year, index) => {
                if(data[year]){
                    worksheet.getRow(rowIndex).getCell(index + 3).value = Number(data[year]) || 0;
                }
                });
                const totalValue = getTotalByRow(rowIndex);
                worksheet.getRow(rowIndex).getCell(headers.length + 3).value = totalValue;
            };

            // Hàm để ghi dữ liệu vào worksheet
            const mapDataToWorkSheet = (item: inspectionReportApi) => {
                let rowIndex = 0;
                let lastRow = 0;
                if(item.inspectionType == "SPECIALIZATION"){
                    rowIndex = 4;
                    lastRow = districts.length + 2 + fieldList.length;
                }
                else{
                    rowIndex = 13 + districts.length + fieldList.length ;
                }
                const { year, inspectionType, inspections, inspectionPlan, inspectionIncident, targets, fields, reportTargetDetail, inspectionResults, handleViolations } = item;
                writeData(rowIndex++, { [year]: inspections });
                writeData(rowIndex++, { [year]: inspectionPlan });
                writeData(rowIndex++, { [year]: inspectionIncident });
                writeData(rowIndex++, { [year]: targets });
                // if(item.inspectionType == "SPECIALIZATION"){
                //     writeData(rowIndex++, { [year]: fields });
                // }
                writeData(rowIndex++ + lastRow, { [year]: inspectionResults });
                writeData(rowIndex++ + lastRow, { [year]: handleViolations });
            };

            // Duyệt qua dữ liệu và ghi vào worksheet
            this.dataExportReport.forEach(item => {
                // Ghi dữ liệu cho các trường
                mapDataToWorkSheet(item);
            });

            // Định dạng tiêu đề
            worksheet.mergeCells('C1:' + this.numToAlpha(headers.length + 2) + '1');
            worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
            worksheet.getColumn(2).width = 35;

            // Format Bold and Italic
            for(let i = 1; i <= 18; i++){
                if(i <= 3){
                    this.formatRowExcelStyleBold(worksheet.getRow(i));
                }
                if(i == 12){
                    this.formatRowExcelStyleBold(worksheet.getRow(i + districts.length + fieldList.length));
                }
                if(i == 4 || i == 7){
                    this.formatCellExcelStyleBoldItalic(worksheet.getRow(i).getCell(2));
                }
                if(i == 10 || i == 11 || i == 13 || (i >= 16 && i <= 18)){
                    this.formatCellExcelStyleBoldItalic(worksheet.getRow(i + districts.length + fieldList.length).getCell(2));
                }
            }
            // Thêm border cho toàn bộ dữ liệu
            const lastRow = worksheet.rowCount;
            const lastCol = worksheet.columnCount;

            for (let row = 1; row <= lastRow; row++) {
            for (let col = 1; col <= lastCol; col++) {
                const cell = worksheet.getRow(row).getCell(col);
                cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' },
                };
                }
            }

            wb.xlsx.writeBuffer().then((data) => {
                let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                fs.saveAs(blob, `Báo cáo cuộc thanh tra.xlsx`);
                this.toast.success(this.translate.instant("success-export-excel"));
            })
            .catch(error => {
                this.toast.error(error.message);
            });
        }
        catch (error) {
            this.toast.error(error.message);
           }
        }else{
            this.toast.success(this.translate.instant("global_not-found"));
        }
    }

    formatRowExcelStyleBold(row: ExcelJS.Row){
        row.font = { bold: true };
    }

    formatCellExcelStyleBoldItalic(cell: ExcelJS.Cell){
        cell.font = { bold: true, italic: true};
    }

    getDistinctYears(data) {
        // Tạo ra danh sách năm để tạo các cột
        let years: any[];
        years= [...new Set(data.map(item => item.year))];
        return years;
    }

    getUniqueDistricts(inspectionReports: inspectionReportApi[]): string[] {
        const districts = inspectionReports.reduce((acc: string[], report) => {
            const targetDetail = report.reportTargetDetail ?? [];
        if (targetDetail.length > 0) {
            const districtList = report.reportTargetDetail.map(detail => detail.district);
            return acc.concat(districtList);
        }
        return acc;
        }, []);
  
    return Array.from(new Set(districts));
  }

  getUniqueFields(inspectionReports: inspectionReportApi[]): string[] {
    const fields = inspectionReports.reduce((acc: string[], report) => {
        const fieldDetail = report.reportFieldDetail ?? [];
    if (fieldDetail.length > 0) {
        const fieldList = report.reportFieldDetail.map(detail => detail.fieldName);
        return acc.concat(fieldList);
    }
    return acc;
    }, []);

return Array.from(new Set(fields));
}

    getDataWithoutYearAndChildren(report) {
        // Lấy ra tất cả keys của đối tượng, trừ 'year' và 'children'
        const { year, children, ...dataWithoutYearAndChildren } = report;
        
        // Trả về một mảng chứa tất cả giá trị của đối tượng đã loại bỏ 'year' và 'children'
        return Object.values(dataWithoutYearAndChildren);
    }

    getReportTitleByOrderNumber(orderNum){
        try {
            return this.dataInspectionReportTitle.find(s => s.numberOrder == orderNum).name;
        } catch (error) {
            return '';
        }
    }

    getyear() {
        let startYear = 1980;
        var currentYear = new Date().getFullYear();
        var years = []
        for (var i = startYear; i <= currentYear; i++) {
            years.push(i);
        }
        years.sort(function (a, b) { return b - a });
        return years;
    }

    openSaveStatisticModal() {
        this.saveReportModal.open();
    }

    viewListSavingStatistic() {
        this.routerService.navigate(['inspection/statistic']);
        this.resetStatistic();
    }

    async statistic() {
        if(this.selectionStatisticCode == 1){
            this.isStatisticInspection = false;
            if (this.statisticByTimeId == 'Date2Date') {
                if (!moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
                    this.validFrom.format = true;
                    return
                }
                if (!moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
                    this.validTo.format = true;
                    return
                }
                if (this.selectionFromDate == null || this.selectionFromDate == '') {
                    this.validFrom.require = true;
                    return
                }
                if (this.selectionToDate == null || this.selectionToDate == '') {
                    this.validTo.require = true;
                    return
                }
                if (this.selectionFromDate > this.selectionToDate) {
                    this.validAll = true;
                    return
                }
            }
            this.check();
            const data = {
                fieldCode: this.selectionDataId,
                timeType: this.statisticByTimeId,
                year: this.selectionYear,
                inspectionType: this.selectionInspectionTypeCode,
                statisticType: this.selectionStatisticCode
                // criteriaCode: this.selectionCriterionId
            }
            this.callApi(data);
        }
        else
        {
            await this.staticInspection();
            this.isStatisticInspection = true;
        }
    }


    async staticInspection(): Promise<void> {
        return new Promise((resolve) => {
            setTimeout(() => {
                this.check();
                let years = this.selectionYear == 0 ? null : this.selectionYear.toString();
                this.statistictService.getInspectionReport(null, null, years).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.dataExportReport = result.data as inspectionReportApi[];
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                        this.dataExportReport = null;
                    }
                    resolve();
                }, error => {
                    this.dataExportReport = null;
                    resolve();
                });
            }, 1000);
        },
    );
    }

    check() {
        if (this.statisticByTimeId == 'null') { this.statisticByTimeId = null }
        if (this.statisticByTimeId == 'Year' && this.selectionYear == null) {
            this.selectionYear = 0;
        }
        if (this.statisticByTimeId == 'Quarter' && this.selectionQuarter == null) {
            this.selectionQuarter = 0;
        }
        if (this.statisticByTimeId == 'Month' && this.selectionMonth == null) {
            this.selectionMonth = 0;
        }
    }

    isDisabledTime() {
        // if (this.selectionDataId != null) {
        //     return false
        // }
        // return true
        return false
    }

    isDisabledZone() {
        if (this.selectionDataId != null) {
            return false
        }
        return true
    }

    open() {
        this._selectbox.refresh();
        this.isHiddenEditorWidget = false;
    }

    resetStatistic() {
        if(!this.isShowInspectionReport){
            this.showOrHiden = false;
            this.statisticByTimeId = null;
            this.selectionInspectionTypeCode = 1;
            this.selectionDataId = null;
            this.dataStatistic = null;
            this._selectbox.refresh();
            this._selectboxField.selectedRow(this.field[0]);
        }
        else{
            this.dataExportReport = null;
            this.selectionYear = 0;
        }
    }

    numToAlpha(num: number) {
        let alpha = '';
        for (; num >= 0; num = parseInt((num / 26).toString(), 10) - 1) {
          alpha = String.fromCharCode(num % 26 + 0x41) + alpha;
        }
    
        return alpha;
      }

    //#endregion
}
