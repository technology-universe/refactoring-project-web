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
import { dataCreateApi, inspectionField, inspectionReportApi, inspectionReportTitle, layer } from '../../shared/models/models';
import { Workbook } from 'exceljs';
import * as fs from 'file-saver';
import * as XLSX from 'xlsx';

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
            name: "Kết quả thanh tra theo năm"
        },
        {
            code: 2,
            name: "Kết quả cuộc thanh tra đến năm"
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
    selectionYear: number = new Date().getFullYear();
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
              inspectionType: 1,
              childrent: []
            },
            {
              numberOrder: 2,
              name: '+ Kế hoạch',
              inspectionType: 1,
              childrent: []
            },
            {
              numberOrder: 3,
              name: '+ Đột xuất',
              inspectionType: 1,
              childrent: []
            },
            {
              numberOrder: 4,
              name: '- Số đối tượng được thanh tra',
              inspectionType: 1,
              childrent: []
            },
            {
              numberOrder: 5,
              name: '+ Lĩnh vực',
              inspectionType: 1,
              childrent: []
            },
            {
                numberOrder: 6,
                name: '- Thủ Dầu Một',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 7,
                name: '- Bàu Bàng',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 8,
                name: '- Bến Cát',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 9,
                name: '- Bắc Tân Uyên',
                inspectionType: 2,
                childrent: []
            },
            {
                numberOrder: 10,
                name: '- Dầu Tiếng',
                inspectionType: 2,
                childrent: []
            },
            {
                numberOrder: 11,
                name: '- Dĩ An',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 12,
                name: '- Thuận An',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 13,
                name: '- Phú Giáo',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 14,
                name: '- Tân uyên',
                inspectionType: 1,
                childrent: []
            },
            {
                numberOrder: 15,
                name: '- Kết quả thanh tra',
                inspectionType: 2,
                childrent: []
            },
            {
                numberOrder: 16,
                name: '- Có lập biên bản vi phạm hành chính',
                inspectionType: 2,
                childrent: []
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
        let url;
        let layer;
        if (data.inspectionType === 1) { // Thành tra chuyên ngành
            layer = "inspSpecObjectResult"
            url = `fieldCode=${data.fieldCode}&year=${data.year}`;
        }
        if (data.inspectionType === 2) { // Thanh tra hành chính
            layer = "inspAdmObjectResult"
            url = `year=${data.year}`;
        }
        this.statistictService.getDataTable(layer, "", "", "", "", url, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.data = data;

                this.dataStatistic = {
                    dataStatistic: result.data,
                    dataAPI: data
                }


                this.toast.success(this.translate.instant("statistic_success"));
                this.showOrHiden = true;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);

            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    exportReport(){
        this.check();
        let years = this.selectionYear == 0 ? null : this.selectionYear.toString();

        // let layer;
        // if (this.selectionInspectionTypeCode === 1) { // Thành tra chuyên ngành
        //     layer = "SPECIALIZATION";
        // }
        // if (this.selectionInspectionTypeCode === 2) { // Thanh tra hành chính
        //     layer = "ADMINISTRATIVE";
        // }

        this.statistictService.getInspectionReport('', '', years).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.dataExportReport = result.data as inspectionReportApi[];
                this.toast.success(this.translate.instant("statistic_success"));
                this.exportReportExcel();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                this.dataExportReport = null;
            }
        }, error => {
            this.toast.error(error.message);
            this.dataExportReport = null;
        });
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
    }

    onChangeInspectionType($event) {
        this.selectionInspectionTypeCode = parseInt($event.target.value);
    }

    onChangeYear($event) {
        let selectYear = $event.target.value;
        if (selectYear == 'null') { this.selectionYear = 0 }
        else { this.selectionYear = $event.target.value; }
    }
    //#endregion

    //#region Method

    exportReportExcel(){
        if(this.dataExportReport !== null && this.dataExportReport !== undefined){
            // const XLSX = require('xlsx');
           try {
            const headers = [...this.getDistinctYears(this.dataExportReport)];; // Hàm này sẽ trả về một mảng các năm duy nhất.
            // Khởi tạo workbook và worksheet.
            const wb = XLSX.utils.book_new();
            const ws_data =[]; // Tạo dòng tiêu đề với các năm

            // Tạo một bản đồ lưu giữ các cột dựa trên năm
            let columnsBasedOnYear = headers.reduce((acc, year) => ({...acc, [year]: []}), {});

            // Đối với mỗi report, xác định dữ liệu và đưa vào cột tương ứng
            this.dataExportReport.forEach(report => {
                let rowData = this.getDataWithoutYearAndChildren(report);
                columnsBasedOnYear[report.year].push(...rowData);
            });

            // Tối đa hóa số lượng dòng dựa trên cột có nhiều giá trị nhất
            let maxRows = Math.max(...Object.values(columnsBasedOnYear).map(col => (col as any[]).length));
            let haftOfMaxRows = maxRows/ 2;
            
            // Thêm cột "Tổng cộng" vào cuối
            console.log(columnsBasedOnYear);
            ws_data.push(['STT','Nội dung','Số liệu theo chu kỳ']);
            ws_data.push(['','',...headers, 'Tổng cộng']);
            // Làm đầy các cột còn thiếu dữ liệu và tạo các hàng dữ liệu
            for (let i = 0; i < maxRows; i++) {
                let dataSet: any[] = [];
                let rowTotal = 0;
                headers.forEach(elm => {
                    let value;
                    // Kiểm tra nếu là thanh tra hành chính
                    if(columnsBasedOnYear[elm][0] == "ADMINISTRATIVE"){
                        if(i < haftOfMaxRows){
                             value = columnsBasedOnYear[elm][i + 1] || null;
                            
                        }
                        if(i > haftOfMaxRows){
                                // dataSet.push(columnsBasedOnYear[elm][i] || null);
                            value = columnsBasedOnYear[elm][i] || null;
                        }
                    }
                    // Nếu là thanh tra chuyên ngành
                    else{
                        if(i > haftOfMaxRows - 1 && columnsBasedOnYear[elm][0] == "SPECIALIZATION"){
                                value = columnsBasedOnYear[elm][(i) - haftOfMaxRows] || null;
                        }
                        else{
                            value = '';
                        }
                    }
                    rowTotal += isNaN(parseFloat(value)) ? 0 : parseFloat(value);
                    dataSet.push(value);
                });
                
                // console.log(...headers.map(year => columnsBasedOnYear[year][0] == "ADMINISTRATIVE" || columnsBasedOnYear[year][15] == "SPECIALIZATION"));
                if( i == 0){
                    ws_data.push(['1.','Thanh tra chuyên nghành']);
                }
                if(i == haftOfMaxRows + 1){
                    ws_data.push(['2.','Thanh tra hành chính']);
                }
                if(i == 5 || i == (haftOfMaxRows + 6)){
                    ws_data.push(['','+ Địa chỉ']);
                }
                if(i < haftOfMaxRows){
                    ws_data.push(['', this.getReportTitleByOrderNumber(i+1), ...dataSet, rowTotal.toString()]);
                }
                if(i > haftOfMaxRows){
                        ws_data.push(['', this.getReportTitleByOrderNumber((i) - haftOfMaxRows), ...dataSet, rowTotal.toString()]);
                }
            }
            ws_data.splice(haftOfMaxRows + 3, 1);
            // Thêm dữ liệu vào sheet
            const ws = XLSX.utils.aoa_to_sheet(ws_data);

            // Định nghĩa các ô cần merge
            const merge = [
                { s: { r: 0, c: 2 }, e: { r: 0, c: headers.length + 2 } }
            ];
            
            // Thêm thông tin merge vào worksheet
            if(!ws['!merges']) ws['!merges'] = [];
            merge.forEach(m => ws['!merges'].push(m));

            // Tên cột có thể điều chỉnh được độ rộng nếu cần
            var wscols = [
                { width: 10 }, // Cột 'STT' giả sử rằng 10 ký tự
                { width: 35 }, // Cột 'Nội dung'
                // Thêm các độ rộng cột khác tại đây nếu cần
            ];
            ws['!cols'] = wscols;
            

            XLSX.utils.book_append_sheet(wb, ws, 'Report');
            
            // Xuất file Excel
            XLSX.writeFile(wb, 'Báo cáo cuộc thanh tra.xlsx');
            this.toast.success("Xuất file Excel thành công");
        } 
        catch (error) {
            this.toast.error(error.message);
           }
        }
    }


getDistinctYears(data) {
    // Tạo ra danh sách năm để tạo các cột
    let years: any[];
    years= [...new Set(data.map(item => item.year))];
    return years;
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

    statistic() {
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

        this.dataStatistic = {
            dataAPI: data
        }

        //this.callApi(data);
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
        if (this.selectionDataId != null) {
            return false
        }
        return true
    }

    isDisabledZone() {
        if (this.selectionDataId != null) {
            return false
        }
        return true
    }

    isDisabledStatisticBtn() {
        return !this.selectionDataId;
    }

    open() {
        this._selectbox.refresh();
        this.isHiddenEditorWidget = false;
    }

    resetStatistic() {
        this.showOrHiden = false;
        this.statisticByTimeId = null;
        this.selectionYear = null;
        this.selectionInspectionTypeCode = 0;
        this._selectbox.refresh();
        this.selectionDataId = null;
        this.dataStatistic = null;
        this._selectboxField.selectedRow(this.field[0]);
    }

    //#endregion
}
