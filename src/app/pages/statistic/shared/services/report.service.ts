import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ElementRef, Injectable, ViewChild } from '@angular/core';
import { environment } from '@env/environment';
import { BehaviorSubject } from 'rxjs';
import { CacheAll } from '@core/lib/cache';
import { ConstantReport } from '@core/constant/api-report/Constant';
import { Constant } from '@core/constant/api-map/Constant';
import { Constant as ContantDepartment } from '@app/core/constant/api-main/Constant';
import { DatePipe } from '@angular/common';
import { Workbook } from 'exceljs';
import * as fs from 'file-saver';
import { TranslateService } from '@ngx-translate/core';
import autoTable from 'jspdf-autotable';
import { jsPdfTable } from '../sharemodles/font';
import { jsPDF } from 'jspdf';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { statisticPB } from '../sharemodles/models';


@Injectable()
export class ReportService {
    @ViewChild('exportTableCount') exportTableCount: ElementRef;
    @ViewChild('exportTable') exportTable: ElementRef;

    sortBy = 'asdasdas';

    private dataTable = new BehaviorSubject<any>('');
    dataTableOb = this.dataTable.asObservable();

    private statistic = new BehaviorSubject<any>('');
    statisticOb = this.statistic.asObservable();

    // private refesStatistic = new BehaviorSubject<any>('');
    // refesStatisticObservable = this.refesStatistic.asObservable();

    token: string;

    constructor(private http: HttpClient,
        private datePipe: DatePipe,
        public translate: TranslateService
    ) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    }


    shreData(data) {
        this.dataTable.next(data);
    }

    shreStatistic(statistic) {
        this.statistic.next(statistic);
    }

    // sharerefesStatistic(data) {
    //     this.refesStatistic.next(data);
    // }

    // systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    reportAPI = environment.REPORT_API_URL;



    //////////////////////////////////////
    // getListDataStatistic(searchKey: string) {
    //     const headers = new HttpHeaders({
    //         'Content-Type': 'application/json',
    //         'Authorization': 'Bearer ' + this.token
    //     });

    //     const url = this.systemApiUrl.concat(Constant.STATISTIC_GET_LIST_DATA).replace("{searchKey}", searchKey);
    //     return this.http.get(url, { headers: headers });
    // }
    getListDepartment(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);

        return this.http.get(url, { headers: headers });
    }
    getListCriterion(code: string, subCode: string = '') {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CRITERION)
            .replace("{code}", code)
            .replace("{subCode}", subCode)
        return this.http.get(url, { headers: headers });
    }
    getListDistrict(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        const url = `${this.mainApiUrl}${Constant.GET_LIST_DISTRICT}`
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)

        return this.http.get<any>(url, { headers: headers })
    }
    getListWardOfDistrictCode(districtCode: string = 'districtCode', sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        const url = `${this.mainApiUrl}${ConstantReport.GET_LIST_WARD_OF_DISTRICT}`
            .replace('{districtCode}', districtCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)

        return this.http.get<any>(url, { headers: headers })
    }
    callExcel(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEEXCEL);
        return this.http.post(url, data, { headers: headers, responseType: 'blob' });
    }
    createReportCtrol(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORT);

        return this.http.post(url, data, { headers: headers });
    }

    saveReportCtrol(data: any) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_REPORT);

        return this.http.post(url, data, { headers: headers });
    }


    getListStatistic() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_REPORT);
        return this.http.get(url, { headers: headers });
    }

    deleteStatistic(id: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_DELETE_REPORT).replace("{id}", id);

        return this.http.delete(url, { headers: headers });
    }
    getListSample() {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_LIST_SAMPLE);
        return this.http.get(url, { headers: headers });
    }

    getReportSample(data) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_SAMPLE_REPORT);
        return this.http.post(url, data, { headers: headers, responseType: 'blob' });
    }

    getSampleByID(id) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        let a = this.reportAPI.concat(ConstantReport.STATISTIC_GET_SAMPLE_ID).replace("{path}", id);
        return a
    }
    getDataTable(layer: string, subCode: string, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = `${this.mainApiUrl}${Constant.GET_RECORD_BY_LAYER}${urlj}`
            .replace('{layer}', layer)
            .replace('{subCode}', subCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        console.log(url)
        return this.http.get<any>(url, { headers: headers })
    }
    getDataExcel(layer: string, subCode: string, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = `${this.mainApiUrl}${Constant.GET_EXCELL_BY_LAYER}${urlj}`
            .replace('{layer}', layer)
            .replace('{subCode}', subCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        // const url = this.mainApiUrl.concat(Constant.GET_EXCELL_BY_LAYER);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }
    // getSampleByID(id) {
    //     const headers = new HttpHeaders({
    //         'Content-Type': 'application/json',
    //         'Authorization': 'Bearer ' + this.token,
    //     });
    //     const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_SAMPLE_ID).replace("{id}", id);
    //     return this.http.get(url, { headers: headers, responseType:'blob'});
    // }
    ////////////////////////////////
    createStatisticPB(data: statisticPB) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBCERT);

        return this.http.post(url, data, { headers: headers });
    }
    createStatisticPBDoc(data: statisticPB) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBDOC);

        return this.http.post(url, data, { headers: headers });
    }

    generatePdf(table) {
        jsPdfTable.openSanFont();
        jsPdfTable.openSanBold();

        const doc = new jsPDF();

        doc.setFont('Open-Sans-Regular', 'normal',);

        doc.setFontSize(20);
        doc.text(`Hello Thái Dúi
        xuns
        đấ 
        
        kakaka
        áđâs ${this.sortBy} `, 10, 10);

        autoTable(doc, { html: '#' + table, styles: { font: 'Open-Sans-Regular', }, headStyles: { font: 'Roboto-Bold', fontSize: 12, valign: "middle", halign: 'center' }, theme: "grid", startY: 80 });
        doc.save('table.pdf')
    }
    generateExcel(dataExport) {
        //Excel Title, Header, Data
        var title = 'title sheet';
        var data = dataExport;
        var header = [];
        var headerEn = Object.keys(data[0])
        for (let i = 0; i < headerEn.length; i++) {
            let headermer = 'statistic-data-' + headerEn[i];
            header.push(this.translate.instant(headermer));
        }

        //Create workbook and worksheet
        let workbook = new Workbook();
        let worksheet = workbook.addWorksheet('sheet 1');

        //Add Row and formatting
        let titleRow = worksheet.addRow([title]);
        titleRow.font = { name: 'Comic Sans MS', family: 4, size: 16, underline: 'double', bold: true }
        worksheet.addRow([]);
        let subTitleRow = worksheet.addRow(['Date : ' + this.datePipe.transform(new Date(), 'medium')])

        worksheet.mergeCells('A1:D2');
        //Blank Row 
        worksheet.addRow([]);
        //Add Header Row
        let headerRow = worksheet.addRow(header);
        worksheet.columns.forEach(function (column, i) {
            var maxLength = 0;
            column["eachCell"]({ includeEmpty: true }, function (cell) {
                var columnLength = cell.value ? cell.value.toString().length : 15;
                if (columnLength > maxLength) {
                    maxLength = columnLength;
                }
            });
            column.width = maxLength < 10 ? 15 : maxLength;
        });
        // Cell Style : Fill and Border
        headerRow.eachCell((cell, number) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFFF00' },
                bgColor: { argb: 'FF0000FF' }
            }
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
        })

        // worksheet.addRows(dataExport);
        // Add Data and Conditional Formatting
        for (let i = 0; i < data.length; i++) {
            var d = Object.values(data[i])

            let row = worksheet.addRow(d);
            row.eachCell((cell) => {
                cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
            })
        }

        worksheet.addRow([]);
        //Footer Row
        let footerRow = worksheet.addRow(['This is system generated excel sheet.']);
        footerRow.getCell(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFCCFFE5' }
        };
        footerRow.getCell(1).border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
        //Merge Cells
        worksheet.mergeCells(`A${footerRow.number}:F${footerRow.number}`);
        //Generate Excel File with given name
        workbook.xlsx.writeBuffer().then((data) => {
            let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            fs.saveAs(blob, 'sheet.xlsx');
        })
    }
    checkDataCallApiRecord(data) {
        var url = "";
        if (data.wardCode != null && data.wardCode != 'all') {
            url = `wardCode=${data.wardCode}`;
        }
        if (data.districtCode != null && data.districtCode != 'all') {
            url = url + `&districtCode=${data.districtCode}`;
        }
        if (data.year != null) {
            url = url + `&year=${data.year}`;
        }
        if (data.month != null) {
            url = url + `&month=${data.month}`;
        }
        if (data.quarter != null) {
            url = url + `&quarter=${data.quarter}`;
        }
        if (data.fromDate != null) {
            url = url + `&fromDate=${data.fromDate}`;
        }
        if (data.toDate != null) {
            url = url + `&toDate=${data.toDate}`;
        }
        return url
    }

}