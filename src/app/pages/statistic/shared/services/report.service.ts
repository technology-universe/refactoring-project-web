import { HttpClient, HttpParams } from '@angular/common/http';
import { ElementRef, Injectable, ViewChild } from '@angular/core';
import { environment } from '@env/environment';
import { CacheAll } from '@core/lib/cache';
import { ConstantReport } from '@core/constant/api-report/Constant';
import { Constant } from '@core/constant/api-map/Constant';
import { Constant as ContantDepartment } from '@app/core/constant/api-main/Constant';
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
import { GlobalVariables } from '@app/core/constant/global-variables';
import { appendQueryParamsToUrl } from '@app/core/utils/token.util';


@Injectable()
export class ReportService {
    @ViewChild('exportTableCount') exportTableCount: ElementRef;
    @ViewChild('exportTable') exportTable: ElementRef;

    sortBy = 'asdasdas';


    token: string;

    constructor(private http: HttpClient,
        public translate: TranslateService,
    ) {
        this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    }

    mainApiUrl = environment.MAIN_API_URL;
    itdApiUrl = environment.ITD_API_URL;
    reportAPI = environment.REPORT_API_URL;
    systemApiUrl = environment.SYSTEM_API_URL;
    pbApiUrl = environment.PB_API_URL;
    catApiUrl = environment.CAT_API_URL;


    getListDepartment(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', extendUrl: string = '') {
        const url = this.catApiUrl.concat(ContantDepartment.DEPARTMENT_LIST)
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey).concat(extendUrl);

        return this.http.get(url);
    }
    getListProcedure(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', code) {
        const url = `${this.catApiUrl}${ContantDepartment.AF_GET_LIST}&departmentCode=${code}`
            .replace("{sortBy}", sortBy)
            .replace("{sortOrder}", sortOrder)
            .replace("{searchKey}", searchKey);
        return this.http.get(url);
    }
    getListCriterion(code: string, subCode: string = '', urlExtend: string = '') {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CRITERION)
            .replace("{code}", code)
            .replace("{subCode}", subCode)
            .concat(urlExtend)
        return this.http.get(url);
    }

    getListResult()
    {
        const url = this.catApiUrl.concat(ConstantReport.STATISTIC_GET_RESULT_DOC);
        return this.http.get(url);
    }

    getListTypeObjCert(code: string) {
        const url = this.catApiUrl.concat(ContantDepartment.DEPART_OBJECT_CLASS_GET_LIST)
            .replace("{code}", code)
        return this.http.get(url);
    }
    getListDistrict(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
        const url = `${this.catApiUrl}${Constant.GET_LIST_DISTRICT}`
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
            .replace('{provinceCode}', GlobalVariables.provinceCode)

        return this.http.get<any>(url)
    }
    getIndClus() {
        const url = `${this.itdApiUrl}${ConstantReport.GET_LIST_INDUSTRY_CLUSTER}`
        return this.http.get<any>(url)
    }
    getListWardOfDistrictCode(districtCode: string = 'districtCode', sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
        const url = `${this.catApiUrl}${ConstantReport.GET_LIST_WARD_OF_DISTRICT}`
            .replace('{districtCode}', districtCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)

        return this.http.get<any>(url)
    }
    getListWardByProvinceId(provinceId: string, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '') {
        const url = `${this.catApiUrl}${ContantDepartment.WARD_BY_PROVINCE_ID}`
            .replace('{provinceId}', provinceId)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)

        return this.http.get<any>(url)
    }
    exportFile(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_EXPORT_FILE);
        return this.http.post(url, data);
    }
    callExcel(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEEXCEL);
        return this.http.post(url, data, { responseType: 'blob' });
    }
    callWord(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEWORD);
        return this.http.post(url, data, { responseType: 'blob' });
    }
    exportExcelPBRecord(urlj, type) {
        const url = `${this.pbApiUrl}${(Constant.EXPORT_RECORD_BY_PBDOC)}?${urlj}`
            .replace('{type}', type);

        return this.http.get(url, { responseType: 'blob' });
    }
    exportExcelPB(data: any, type) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEEXCEL_PB).replace('{type}', type);
        return this.http.post(url, data, { responseType: 'blob' });
    }
    exportWordPB(data: any, type) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEWORD_PB).replace('{type}', type);
        return this.http.post(url, data, { responseType: 'blob' });
    }
    exportWordInspection(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_INSPECTIONREPORT_EXPORT_WORD);
        return this.http.post(url, data, { responseType: 'blob' });
    }

    exportPDFPB(data: any, type) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEPDF_PB).replace('{type}', type);
        return this.http.post(url, data, { responseType: 'blob' });
    }

    createReportCtrol(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORT);
        return this.http.post(url, data);
    }
    createReportInspection(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_INSPECTIONREPORT);
        return this.http.post(url, data);
    }
    getList(searchKey: string) {
        const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDE,FMITDAE");
        return this.http.get(url);
    }
    getListAllowStatistic(searchKey: string) {
        const url = this.systemApiUrl.concat(LayerConstant.LAYER_LIST_GET_ALL).replace("{searchKey}", searchKey).replace("{funcCode}", "FMITDA,FMITDE,FMITDAE").concat('&allowStatistic=1');
        return this.http.get(url);
    }
    saveReportCtrol(data: any) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_REPORT);
        return this.http.post(url, data);
    }


    getListStatistic() {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_REPORT);
        return this.http.get(url);
    }

    deleteStatistic(id: string) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_DELETE_REPORT).replace("{id}", id);
        return this.http.delete(url);
    }
    getListSample(typeCode: string) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_LIST_SAMPLE).replace("{typeCode}", typeCode);
        return this.http.get(url);
    }
    updateReport(id: string, data) {
        let url = this.reportAPI.concat(LayerConstant.UPDATE_REPORT_SAMPLE)
                                .replace("{id}", id)    
        return this.http.put(url, data);
    }
    getReportSample(data) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_SAMPLE_REPORT);
        return this.http.post(url, data);
    }
    viewReport(path: string) {
        let encodePath = encodeURIComponent(path);
        const url = this.reportAPI.concat(ConstantReport.REPORT_SAMPLE_VIEW_FILE)
            .replace("{path}", encodePath);
        return url;
    }
    deleteReport(path: string){
        let encodePath = encodeURIComponent(path);

        const url = this.reportAPI.concat(ConstantReport.REPORT_DELETE_SAMPLE_VIEW_FILE)
                                  .replace("{path}", encodePath);
        return this.http.delete(url);
      }
    getSampleByID(id) {
        let urlExample = this.reportAPI.concat(ConstantReport.STATISTIC_GET_SAMPLE_ID).replace("{path}", id);

        return urlExample
    }

    getDataTable(layer: string, subCode: string, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string, criUrl:string, queryParams?: any) {
        var url = `${this.mainApiUrl}${Constant.GET_RECORD_BY_LAYER}${urlj}${criUrl}`
            .replace('{layer}', layer)
            .replace('{subCode}', subCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&');
        url = appendQueryParamsToUrl(url, queryParams);
        return this.http.get<any>(url)
    }

    getDataTableListPaging(layer: string, subCode: string, pageIndex: number, pageSize: number, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string, criUrl:string, queryParams?: any) {
        var url = `${this.itdApiUrl}${Constant.GET_RECORD_BY_LAYER_LIST_PAGING}${urlj}${criUrl}`
            .replace('{layer}', layer)
            .replace('{subCode}', subCode)
            .replace('{pageIndex}', pageIndex.toString())
            .replace('{pageSize}', pageSize.toString())
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.concat('&statistic=true')
        url = url.replace(/&+/g, '&');
        url = appendQueryParamsToUrl(url, queryParams);

        return this.http.get<any>(url)
    }

    getDataTableInspectionListPaging(inspectionType: string, pageIndex: number, pageSize: number, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string = '', criUrl: string = '') {
        var url = `${this.itdApiUrl}${Constant.GET_RECORD_INSPECTION_BY_LAYER_LIST_PAGING}${urlj}${criUrl}`
            .replace('{inspectionType}', inspectionType)
            .replace('{pageIndex}', pageIndex.toString())
            .replace('{pageSize}', pageSize.toString())
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&');
        return this.http.get<any>(url)
    }

    getDataTableExcel(inspectionType: string, year: number, statisticType: string, urlj: string = '', criUrl: string = '') {
        var url = `${this.itdApiUrl}${Constant.GET_RECORD_INSPECTION_EXCEL}${urlj}${criUrl}`
            .replace('{inspectionType}', inspectionType)
            .replace('{year}', year.toString())
            .replace('{statisticType}', statisticType.toString())
        url = url.replace(/&+/g, '&');
        return this.http.get(url, { responseType: 'blob' });
    }

    getDataExcel(layer: string, subCode: string, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string, criUrl:string) {
        let url = `${this.itdApiUrl}${Constant.GET_EXCELL_BY_LAYER}${urlj}${criUrl}`
            .replace('{layer}', layer)
            .replace('{subCode}', subCode)
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&');
        return this.http.get(url, { responseType: 'blob' });
    }

    getObjTypeByObjClass(objClass: string, sortBy: string = 'name', sortOrder: string = 'asc') {
        const url = this.catApiUrl.concat(Constant.OBJ_TYPE_OBJ_CLASS)
        .replace('{objClass}', objClass)
        .replace('{sortBy}', sortBy)
        .replace('{sortOrder}', sortOrder);
        return this.http.get(url);
    }

    createStatisticPB(data: statisticPBCert) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBCERT);
        return this.http.post(url, data);
    }

    createStatisticPBCertRecord(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        var url = `${this.pbApiUrl}${Constant.GET_RECORD_BY_PBCERT}${urlj}`
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&')
        return this.http.get<any>(url)
    }

    createStatisticPBCertRecordListPaging(pageIndex: number, pageSize: number, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        var url = `${this.pbApiUrl}${Constant.GET_RECORD_BY_PBCERT_LIST_PAGING}${urlj}`
            .replace('{pageIndex}', pageIndex.toString())
            .replace('{pageSize}', pageSize.toString())
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&')
        return this.http.get<any>(url)
    }

    createStatisticPBDocRecord(sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        var url = `${this.pbApiUrl}${Constant.GET_RECORD_BY_PBDOC}${urlj}`
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&')
        return this.http.get<any>(url)
    }

    createStatisticPBDocRecordListPaging(pageIndex: number, pageSize: number, sortBy: string = 'code', sortOrder: string = 'asc', searchKey: string = '', urlj: string) {
        var url = `${this.pbApiUrl}${Constant.GET_RECORD_BY_PBDOC_LIST_PAGING}${urlj}`
            .replace('{pageIndex}', pageIndex.toString())
            .replace('{pageSize}', pageSize.toString())
            .replace('{sortBy}', sortBy)
            .replace('{sortOrder}', sortOrder)
            .replace('{searchKey}', searchKey)
        url = url.replace(/&+/g, '&')
        return this.http.get<any>(url)
    }

    createStatisticPBDoc(data: statisticPBDoc) {
        const url = this.reportAPI.concat(ConstantReport.STATISTIC_GET_CREATEREPORTPBDOC);
        return this.http.post(url, data);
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
        var day = moment().format('DD');
        var month = moment().format('MM');
        var year = moment().format('YYYY');


        var data = dataExport;
        var header = label;
        var headerTitle = title;

        let workbook = new Workbook();
        let worksheet = workbook.addWorksheet('sheet 1');

        worksheet.mergeCells('A1:C1');
        worksheet.mergeCells('A2:C2');
        worksheet.mergeCells('F1:M1');
        worksheet.mergeCells('F2:M2');
        worksheet.mergeCells('F3:M3');
        worksheet.mergeCells('B6:K8');

        worksheet.getCell('A1').value = 'UBND ' + GlobalVariables.provinceName().toUpperCase();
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
        worksheet.getCell('K4').value = GlobalVariables.provinceName() + ', ngày ' + day + ' tháng ' + month + ' năm ' + year;
        worksheet.getCell('K4').font = { name: 'Times New Roman', family: 4, size: 11, italic: true }
        worksheet.addRow([]);

        worksheet.getCell('B6').value = headerTitle.toUpperCase();
        worksheet.getCell('B6').font = { name: 'Times New Roman', family: 4, size: 13, bold: true };
        worksheet.getCell('B6').alignment = { horizontal: 'center', wrapText: true, vertical: 'middle' };

        worksheet.addRow([]);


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
            cell.font = { name: 'Times New Roman', family: 4, size: 13, bold: true };
        })

        for (let i = 0; i < data.length; i++) {
            var d = Object.values(data[i])
            let row = worksheet.addRow(d);
            row.eachCell((cell, colNumber: 2) => {
                cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
            })
        }

        worksheet.addRow([]);
        let footerRow = worksheet.addRow(['This is system generated excel sheet.']);
        footerRow.getCell(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFCCFFE5' }
        };
        footerRow.getCell(1).border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
        worksheet.mergeCells(`A${footerRow.number}:F${footerRow.number}`);
        workbook.xlsx.writeBuffer().then((data) => {
            let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            fs.saveAs(blob, `${title}.xlsx`);
        })
    }
    checkDataCallApiRecord(data) {
        var url = "";
        if (data?.wardCode != null) {
            url = `wardCode=${data.wardCode}`;
        }
        if (data?.districtCode != null) {
            url = url + `&districtCode=${data.districtCode}`;
        }

        url = this.checkTime(data, url)

        return url
    }
    CheckListCri(cri) {
        let _url = "";
        for (let i = 0; i < cri.length; i++) {
            _url = _url + ',' + cri[i].code
        }
        _url = _url.replace(/^\,+/g, '')
        return _url
    }
    checkDataCallApiRecordPBDoc(data, code) {
        var url = "";
        if (data.departmentCode != null) {
            url = `departmentCode=${data.departmentCode}`;
        }
        if (data.admstrProcedCode != null) {
            url = url + `&admstrProcedCode=${data.admstrProcedCode}`;
        }
        if (data.criteriaCode != null) {
            url = url + `&statuses=${code}`;
        }

        if(data.resultCode != null)
        {
            url = url + `&resultCode=${data.resultCode }`;

        }
        url = this.checkTime(data, url)
        return url
    }
    checkDataCallApiRecordPBCert(data, code) {
        var url = "";
        if (data.departmentCode != null) {
            url = `departmentCode=${data.departmentCode}`;
        }
        if (data.objClassCode != null) {
            url = url + `&objClassCode=${data.objClassCode}`;
        }
        if (data.objClassSubCode != null) {
            url = `&objClassSubCode=${data.objClassSubCode}`;
        }
        if (data.criteriaCode == 'Status') {
            url = url + `&statuses=${code}`;
        }

        if (data.criteriaCode == 'ActType') {
            url = url + `&actTypeCodes=${code}`;
        }
        if (data.criteriaCode == 'CertType') {
            url = url + `&certTypeCode=${code}`;
        }
        if (data.typeOfCertExpDate) {
            url = url + `&typeOfCertExpDate=${data.typeOfCertExpDate}`;
        }
        url = this.checkTime(data, url)
        return url
    }
    checkTime(data, url) {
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
    getSampleDetail(id: string) {
        const url = this.reportAPI.concat(ConstantReport.SAMPLE_REPORT_GET_DETAIL)
            .replace("{id}", id);

        return this.http.get(url);
    }

    returnSampleReportUrl(path: string) {
        let encodePath = encodeURIComponent(path);
        const url = this.reportAPI.concat(ConstantReport.SAMPLE_REPORT_VIEW_FILE)
            .replace("{path}", encodePath);
        return url;
    }
}
