import { Component, Input, ViewChild, OnInit } from '@angular/core';
import { ImportExcelResultModel } from '@app/pages/category/shared/models/category.model';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'export-result-modal',
  templateUrl: './export-result-modal.component.html',
  styleUrls: ['./export-result-modal.component.scss'],
})
export class ExportResultModalComponent implements OnInit {
  @Input() centerPage: boolean;
  @Input() size: string;

  @ViewChild('exportResultModal') modal: any;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;

  excelData: any = [];
  resultData: any = [];

  showingColumn: any = [];
  showingData: any = [];
  page: number = 1;
  pageSize: number = 10;

  constructor(private modalService: NgbModal) {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  ngOnInit(): void {}

  open(
    excelData: any,
    resultData: ImportExcelResultModel,
    showingColumn: string
  ) {
    this.excelData = excelData;
    this.resultData = resultData;
    this.processData(excelData, resultData, showingColumn);
    this.openModal();
  }

  openExceptColumns(excelData: any, resultData: ImportExcelResultModel, exceptColumns: string[], startRow: number) {
    this.resultData = resultData;
    this.showingData = this.resultData?.data?.map((element) => ({
      result: element,
    }));
    this.processDataExceptColumns(excelData, resultData, exceptColumns, startRow);
    this.openModal();
  }

  processData(
    excelData: any,
    resultData: ImportExcelResultModel,
    showingColumn: string
  ) {
    this.showingData = [];
    for (let i = 0; i < excelData.length; i++) {
      this.showingData.push({
        name: excelData[i][showingColumn]
          ? excelData[i][showingColumn]
          : 'global_no-infor',
        result: resultData.data[i],
      });
    }
  }

  processDataExceptColumns(excelData: any, resultData: ImportExcelResultModel, exceptColumns: string[], startRow: number) {
    this.showingColumn = excelData[0];
    for (const exceptColumn of exceptColumns) {
      delete this.showingColumn[exceptColumn];
    }

    const validExcelData = excelData.slice(startRow);
    this.showingData = validExcelData.map((excelRow, index) => {
      const item = {
        index: index + 1,
        result: resultData.data[index],
        ...excelRow,
      };
      return item;
    });
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  close() {
    this.modalReference.close();
  }

  getPercentage(input: number) {
    const percent = Math.round(input * 100 / this.resultData.totalElements);
    const result = !isNaN(percent) ? percent : 0;
    return result + '%';
  }

  getShowingColumnName() {
    return Object.values(this.showingColumn);
  }

  getShowingColumnCode() {
    return Object.keys(this.showingColumn);
  }
}
