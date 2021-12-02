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
import { statisticPBCert, statisticPBDoc } from '../sharemodles/models';
import * as moment from 'moment';
import { LayerConstant } from '@app/core/constant/api-main/Layer_Constant';


@Injectable()
export class ReportService {
    @ViewChild('exportTableCount') exportTableCount: ElementRef;
    @ViewChild('exportTable') exportTable: ElementRef;

    sortBy = 'asdasdas';

    // private dataTable = new BehaviorSubject<any>('');
    // dataTableOb = this.dataTable.asObservable();

    // private statistic = new BehaviorSubject<any>('');
    // statisticOb = this.statistic.asObservable();

    // private refesStatistic = new BehaviorSubject<any>('');
    // refesStatisticObservable = this.refesStatistic.asObservable();

    token: string;

    constructor(private http: HttpClient,
        private datePipe: DatePipe,
        public translate: TranslateService
    ) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    }


    // shreData(data) {
    //     this.dataTable.next(data);
    // }

    // shreStatistic(statistic) {
    //     this.statistic.next(statistic);
    // }

    // sharerefesStatistic(data) {
    //     this.refesStatistic.next(data);
    // }

    // systemApiUrl = environment.SYSTEM_API_URL;
    mainApiUrl = environment.MAIN_API_URL;
    reportAPI = environment.REPORT_API_URL;
    systemApiUrl = environment.SYSTEM_API_URL;

    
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
    getListProcedure(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '',code) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });
        const url = `${this.mainApiUrl}${ContantDepartment.AF_GET_LIST}&departmentCode=${code}`
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);
        // console.log(url)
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
    getListTypeObjCert(code: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.mainApiUrl.concat(ContantDepartment.DEPART_OBJECT_CLASS_GET_LIST)
            .replace("{code}", code)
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
        // console.log(data)
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEEXCEL);
        return this.http.post(url, data, { headers: headers, responseType: 'blob' });
    }
    exportExcelPBRecord(urlj,type) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        const url = `${this.mainApiUrl}${(Constant.EXPORT_RECORD_BY_PBDOC)}/?${urlj}`
            .replace('{type}',type);
        return this.http.get(url, { headers: headers, responseType: 'blob' });
    }
    exportExcelPB(data: any, type) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEEXCEL_PB).replace('{type}',type);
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
    getList(searchKey:string){
        const headers = new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + this.token
        });
        
        const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDE");
        return this.http.get(url, {headers: headers});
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
        let urlExample = this.reportAPI.concat(ConstantReport.STATISTIC_GET_SAMPLE_ID).replace("{path}", id);
        return urlExample
    }
    getDataTable(layer: string, subCode: string, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        var url = `${this.mainApiUrl}${Constant.GET_RECORD_BY_LAYER}${urlj}`
            .replace('{layer}', layer)
            .replace('{subCode}', subCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url=url.replace(/&+/g, '&');
        // console.log(url);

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
    createStatisticPB(data: statisticPBCert) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });

        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBCERT);

        return this.http.post(url, data, { headers: headers });
    }

    createStatisticPBCertRecord(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        var url = `${this.mainApiUrl}${Constant.GET_RECORD_BY_PBCERT}${urlj}`
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url=url.replace(/&+/g, '&')
        // console.log(url);
        return this.http.get<any>(url, { headers: headers })
    }
    createStatisticPBDocRecord(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token,
        });
        var url = `${this.mainApiUrl}${Constant.GET_RECORD_BY_PBDOC}${urlj}`
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url=url.replace(/&+/g, '&')
        // console.log(url);
        return this.http.get<any>(url, { headers: headers })
    }

    createStatisticPBDoc(data: statisticPBDoc) {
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
    generateExcel(title, label, dataExport) {
        //Excel Title, Header, Data
        var day = moment().format('DD');
        var month = moment().format('MM');
        var year = moment().format('YYYY');


        var data = dataExport;
        var header = label;
        var headerTitle = title;

        // var headerEn = Object.keys(data[0])
        // for (let i = 0; i < headerEn.length; i++) {
        //     let headermer = 'statistic-data-' + headerEn[i];
        //     header.push(this.translate.instant(headermer));
        // }

        //Create workbook and worksheet
        let workbook = new Workbook();
        let worksheet = workbook.addWorksheet('sheet 1');

        //Add Row and formatting
        // let titleRow = worksheet.addRow([title]);
        // titleRow.font = { name: 'Comic Sans MS', family: 4, size: 16, underline: 'double', bold: true }
        // worksheet.addRow([]);
        // let subTitleRow = worksheet.addRow(['Date : ' + this.datePipe.transform(new Date(), 'medium')])

        // worksheet.mergeCells('A1:D2');
        worksheet.mergeCells('A1:C1');
        worksheet.mergeCells('A2:C2');
        worksheet.mergeCells('F1:M1');
        worksheet.mergeCells('F2:M2');
        worksheet.mergeCells('F3:M3');
        worksheet.mergeCells('B6:K8');

        worksheet.getCell('A1').value = 'UBND TỈNH BÌNH DƯƠNG';
        worksheet.getCell('A1').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        worksheet.getCell('A2').value = 'SỞ CÔNG THƯƠNG';
        worksheet.getCell('A2').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
        worksheet.getCell('A2').alignment = { horizontal: 'center' };

        worksheet.getCell('F1').value = 'CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM';
        worksheet.getCell('F1').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
        worksheet.getCell('F1').alignment = { horizontal: 'center' };

        worksheet.getCell('F2').value = 'Độc lập - Tự do - Hạnh phúc';
        worksheet.getCell('F2').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
        worksheet.getCell('F2').alignment = { horizontal: 'center' };

        worksheet.getCell('F3').value = '----------------';
        worksheet.getCell('F3').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
        worksheet.getCell('F3').alignment = { horizontal: 'center' };

        worksheet.addRow([]);
        worksheet.getCell('K4').value = 'Bình Dương, ngày ' + day + ' tháng ' + month + ' năm ' + year;
        worksheet.getCell('K4').font = { name: 'Times New Roman', family: 4, size: 11, italic: true }
        worksheet.addRow([]);

        worksheet.getCell('B6').value = headerTitle.toUpperCase();
        worksheet.getCell('B6').font = { name: 'Times New Roman', family: 4, size: 13, bold: true };
        worksheet.getCell('B6').alignment = { horizontal: 'center', wrapText: true, vertical: 'middle' };

        //Blank Row 
        worksheet.addRow([]);
        //Add Header Row
        // worksheet.columns.forEach(function (column, i) {
        //     var maxLength = 0;
        //     column["eachCell"]({ includeEmpty: true }, function (cell) {
        //         var columnLength = cell.value ? cell.value.toString().length : 2;
        //         if (columnLength > maxLength) {
        //             maxLength = columnLength;
        //         }
        //     });
        //     column.width = maxLength < 2 ? 2 : maxLength;
        // });

        let headerRow = worksheet.addRow(header);
        headerRow.eachCell((cell, colNumber) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFFF00' },
                bgColor: { argb: 'FF0000FF' },
            }
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
            cell.alignment = { wrapText: true }
            cell.font= { name: 'Times New Roman', family: 4, size: 13, bold: true };
        })

        // worksheet.addRows(dataExport);
        // Add Data and Conditional Formatting
        for (let i = 0; i < data.length; i++) {
            var d = Object.values(data[i])
            let row = worksheet.addRow(d);
            row.eachCell((cell, colNumber: 2) => {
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
            fs.saveAs(blob, `${title}.xlsx`);
        })
    }
    checkDataCallApiRecord(data) {
        // debugger
        var url = "";
        if (data.wardCode != null && data.wardCode != 'all') {
            url = `wardCode=${data.wardCode}`;
        }
        if (data.districtCode != null && data.districtCode != 'all') {
            url = url + `&districtCode=${data.districtCode}`;
        }

        url = this.checkTime(data,url)

        return url
    }
    CheckListCri(cri){
        let _url="";
        for(let i=0;i<cri.length;i++){
            _url = _url + ','+ cri[i].code
        }
        _url = _url.replace(/^\,+/g ,'')
        return _url
    }
    checkDataCallApiRecordPBDoc(data,code) {
        // debugger
        var url = "";
        if(data.departmentCode != null){
            url = `departmentCode=${data.departmentCode}`;
        }
        if(data.admstrProcedCode != null){
            url = url +`&admstrProcedCode=${data.admstrProcedCode}`;
        }
        if (data.criteriaCode != null) {
            url = url + `&statuses=${code}`;
        }
        url = this.checkTime(data,url)
        return url
    }
    checkDataCallApiRecordPBCert(data,code) {
        // debugger
        var url = "";
        if(data.departmentCode != null){
            url = `departmentCode=${data.departmentCode}`;
        }
        if(data.objClassCode != null){
            url = url+ `&objClassCode=${data.objClassCode}`;
        }
        if(data.objClassSubCode != null){
            url = `&objClassSubCode=${data.objClassSubCode}`;
        }
        if (data.criteriaCode == 'Status') {
            url = url + `&statuses=${code}`;
            // let checkValue = this.CheckListCri(listCri);
            // url=url+checkValue;
        }
        if (data.criteriaCode == 'ActType') {
            url = url + `&actTypeCodes=${code}`;
            // let checkValue = this.CheckListCri(listCri);
            // url=url+checkValue;
        }
        url = this.checkTime(data,url)
        return url
    }
    checkTime(data,url){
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