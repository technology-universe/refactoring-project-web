import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { BehaviorSubject } from 'rxjs';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/api-system/Constant';
import { DatePipe } from '@angular/common';
import { Workbook } from 'exceljs';
import * as fs from 'file-saver';

@Injectable()
export class ReportService {
    private dataTable = new BehaviorSubject<any>('');
    dataTableOb = this.dataTable.asObservable();
    token: string;

    constructor(private http: HttpClient,
        private datePipe: DatePipe) {
        this.token = CacheAll.getCookie("token");
    }


    shreData(data) {
        this.dataTable.next(data);

    }
    systemApiUrl = environment.SYSTEM_API_URL;




    //////////////////////////////////////
    getListStatistic(searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemApiUrl.concat(Constant.STATISTIC_GET_LIST).replace("{searchKey}", searchKey);
        return this.http.get(url, { headers: headers });
    }

    getListPagingStaticList(page: number, sort: string, sortBy: string, searchKey: string) {
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.token
        });

        const url = this.systemApiUrl.concat(Constant.SM_MAIL_LIST_PAGING)
            .replace("{page}", "" + page)
            .replace("{sort}", sort)
            .replace("{sortBy}", sortBy)
            .replace("{searchKey}", searchKey);
        return this.http.get(url, { headers: headers });
    }
    generateExcel(dataExport) {
        //Excel Title, Header, Data
        var title = 'title sheet';
        var data = dataExport;
        var header = Object.keys(data[0])
        console.log(header)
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
            let qty = row.getCell(header.length);
            let color = 'FF99FF99';
            qty.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: color }
            }

        }

        worksheet.getColumn(3).width = 30;
        worksheet.getColumn(4).width = 30;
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


}