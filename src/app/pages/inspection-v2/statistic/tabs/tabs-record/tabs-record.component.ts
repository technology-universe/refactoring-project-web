import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { StatisticService } from '@app/pages/inspection-v2/shared/services/statistic.service';

@Component({
    selector: 'stats-tabs-record',
    templateUrl: './tabs-record.component.html',
    styleUrls: ['./tabs-record.component.scss']
})

export class TabsRecordComponent implements OnInit {
    @ViewChild('inspectionType') _selectboxInspectionType: SelectboxWSearchComponent
    //#region Input, Output

    @Input()
    get statistic(): any { return this._statistic; }
    set statistic(data: any) {
        if (data != null) {
            this._statistic = data;
            
            this.objClassCode = data.objClassCode;
            this.objClassSubCode = '';
            this.subCode = '';
            if (data.objClassSubCode != null) {
                this.objClassSubCode = `/${data.objClassSubCode}`;
                this.subCode = data.objClassSubCode;
            }
        }
        this.dataTable = [];
        this.allDataTable = [];
        this.dataTableFilter = [];
        this.filterData = [];
        this.objectData = [];
        this.newData = [];
        this.show = false;
        this.page = 1;
        this.collectionSize = 0;
    }
    //#endregion

    //#region Const

    //#endregion

    //#region Variable

    private _statistic: any = null;

    dataTable = [];
    allDataTable = [];
    dataTableFilter = [];
    filterData = [];
    objectData = [];

    show: boolean = false;

    page: number = 1;
    pageSize: number = 10;
    collectionSize = 0;

    objClassCode: string;
    objClassSubCode: string = '';
    sort: string = "desc";
    sortBy: string = "createdAt";

    newData = [];

    layerFields: LayerFieldsModel[];
    scrollbarBody: PerfectScrollbarConfigInterface = {};
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    searchKey: string = '';
    subCode: string;

    // countRecord: string = '';

    //#endregion

    //#region Constructor

    constructor(
        private reported: StatisticService,
        private layerListService: LayerListService,
        public toast: ToastrService,
        public basicService: BasicService,
        public authService: AuthService,
        public translate: TranslateService,
    ) {

    }

    //#endregion

    //#region Lifecycle Hook

    public ngOnInit() { }

    ngAfterViewInit(): void {
    }

    public ngOnChanges(changes: SimpleChanges): void {
        if (changes.statistic.currentValue) {
            this.getDataRecord();
        }
    }
    //#endregion

    //#region Event

    formatToDate(dateTime: string) {
        const [date, time] = dateTime.split(' ');
        const [year, month, day] = date.split('-');
        return `${day}-${month}-${year}`;
    }

    changePage($event) {
        this.page = $event as number;
        this.getDataRecord();
    }

    onModelChangeForm(event) {
        this.searchKey = event.search_string;
        this.changePage(1);
    }

    onSelectTitleStatictis(event) {
        this.page = 1;
        this.getDataRecord();
    }

    //#endregion

    //#region Data

    getDataRecord() {
        this.newData = [];
        this.objectData = [];

        let url;
        if (this.statistic.inspectionType === 1) { // Thành tra chuyên ngành
            this.objClassCode = "InspSpecObjectResult"
            url = `fieldsCode=${this.statistic.fieldCode}&year=${this.statistic.year}`;
        }
        if (this.statistic.inspectionType === 2) { // Thanh tra hành chính
            this.objClassCode = "InspAdmObjectResult"
            url = `year=${this.statistic.year}`;
        }

        this.reported.getDataTableListPaging(this.objClassCode, "", this.page, this.pageSize, "", "", this.searchKey, url, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.allDataTable = result.data.content;
                this.dataTableFilter = result.data.content;
                this.dataTable = this.allDataTable;
                this.collectionSize = result.data.totalElements;
                this.show = true;
                this.getLayerFields(this.objClassCode, this.subCode);

            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            if (error.statusText && error.statusText == "Unknown Error") {
                this.toast.error(this.translate.instant("globle_system_error"))
            }
            else this.toast.error(error.message);
        });
    }

    saveExcel() {
        let url;
        if (this.statistic.inspectionType === 1) { // Thành tra chuyên ngành
            this.objClassCode = "InspSpecObjectResult"
            url = `fieldsCode=${this.statistic.fieldCode}&year=${this.statistic.year}`;
        }
        if (this.statistic.inspectionType === 2) { // Thanh tra hành chính
            this.objClassCode = "InspAdmObjectResult"
            url = `year=${this.statistic.year}`;
        }
        this.reported.getDataExcel(this.objClassCode, "", "", "", this.searchKey, url, "").subscribe(res => {
            var file = new File([res], 'excel.xlsx', { type: res.type });
            const url = window.URL.createObjectURL(file);

            var link = document.createElement('a');
            link.href = url;
            link.download = this.objClassCode;

            link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

            setTimeout(() => {
                window.URL.revokeObjectURL(url);
                link.remove();
            }, 100)
        }, error => {
            this.toast.error(error.message);
        });
    }

    getLayerFields(layerCode, layerSubCode) {
        this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.layerFields = result.data as LayerFieldsModel[];
                this.getData()
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getData() {
        this.objectData = [];
        if (this.allDataTable.length > 0) {
            const valueToRemove = ["shape", "objectId", "status", "id", "inspectionResultContent", "inspectionDisciplineContent", "inspectionCriminalSignContent", "inspectionHandleViolationContent", "inspectionFieldName"];
            const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate", "time", "endingDate", "startingDate", "startingDate", "year"]
            for (let a = 0; a < valueToRemove.length; a++) {
                this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
            }
            this.layerFields.forEach(item => {
                const newItem = { ...item };
                newItem.code = Basic.lowercaseFirstLetter(newItem.code);
                this.objectData.push(newItem);
            });

            for (let i = 0; i < this.allDataTable.length; i++) {
                let objectData = Object.keys(this.allDataTable[i]);
                let _dataDetail = {}
                for (let key of objectData) {
                    let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
                    const obj = this.allDataTable[i][key]; // { type: string, data: any}
                    let a = dateFormat.filter(item => item == key)
                    if (a.length > 0) {
                        this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
                    }
                    if (b.length == 0) {
                        _dataDetail[key] = this.allDataTable[i][key];
                    }
                    if (b.length > 0) {
                        _dataDetail[b[0].name] = this.allDataTable[i][key];
                    }
                }
                this.newData.push(_dataDetail);
            }
            this.dataTableFilter = this.newData;
        }
    }

    FormatDateToDDMMYYY(date) {
        let newDate = "";
        let checkDate = / /.test(date);
        if (date == undefined) return newDate = 'Không có thông tin'

        if (checkDate) {
            let spliTime = date.split(" ");
            let dateArrays = spliTime[0].split("-");
            newDate = dateArrays.join("-");
        }
        else {
            let dateArrays = date.split("-");
            newDate = dateArrays.join("-");
        }
        return newDate
    }

    tranformDataResult(data: any) {
        return '- Khái quát đặc điểm: ' + this.formatString(data?.feature) + '\n' +
                    '- Kết quả: ' + this.formatString(data?.result) + '\n' +
                    '- Kết luận: ' + this.formatString(data?.conclusion) + '\n' +
                    '- Biện pháp xử lý: ' + this.formatString(data?.measure) + '\n' +
                    '- Ý kiến khác: ' + this.formatString(data?.idea) + '\n' +
                    '- Kiến nghị: ' + this.formatString(data?.request) + '\n' +
                    '- Vi phạm hành chính: ' + (data?.violate == null ? 'Không' : data.violate.name)  + '\n' +
                    '- Có dấu hiệu tội phạm: ' + (data?.guilty == null ? 'Không' : data.guilty.name)
    }

    tranformDataCriminalSign(data: any) {
        return '- Cơ quan bàn giao: ' + this.formatString(data?.sendAgency) + '\n' +
                '- Đại diện cơ quan bàn giao: ' + this.formatString(data?.sendAgencyRepresentative) + '\n' +
                '- Cơ quan điều tra: ' + this.formatString(data?.investigationAgency) + '\n' +
                '- Đại diện cơ quan điều tra: ' + this.formatString(data?.investigationAgencyRepresentative);
    }

    tranformDataDiscipline(data: any) {
        let content = 'Cá nhân bị kỷ luật: ' + '\n';
        for (let item of data) {
            if (item.user == null) return this.translate.instant('global_no-infor')
            else {
                content = content + '- ' + item.user.lastName + " " + item.user.firstName + '\n';
            }
        }
        return content.replace(/\n$/, "")
    }

    tranformDataViolation(data: any) {
        return "- Hành vi vi phạm hành chính: " + this.formatString(data?.behavior) + "\n" +
                "'- Mức xử phạt: " + this.formatString(data?.punishment) + "\n" +
                "- Số quyết định xử phạt: " + this.formatString(data?.punishmentDecisionNumber) + "\n" +
                "- Biện pháp khắc phục: " + this.formatString(data?.remedy) + "\n" +
                "- Hình phạt bổ sung: " + this.formatString(data?.extraPunishment)
    }

    formatString(data) {
        return (data == null ? '' : data)
    }
}