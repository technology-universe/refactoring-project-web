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
import { dataCreateApi, inspectionField, layer } from '../../shared/models/models';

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
            layer = "InspSpecObjectResult"
            url = `fieldCode=${data.fieldCode}&year=${data.year}`;
        }
        if (data.inspectionType === 2) { // Thanh tra hành chính
            layer = "InspAdmObjectResult"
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
