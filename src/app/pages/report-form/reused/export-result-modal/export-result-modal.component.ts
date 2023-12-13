import { Component, Input, ViewChild, OnInit } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ImportExcelResultModel } from '../../shared/models/report-publication.model';

@Component({
  selector: 'export-result-modal',
  templateUrl: './export-result-modal.component.html',
  styleUrls: ['./export-result-modal.component.scss']
})
export class ExportResultModalComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('LinkTableMapModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;

  excelData: any = [];
  resultData: any = [];

  showingData: any = [];
  page: number = 1;
  pageSize: number = 10;

  constructor(private modalService: NgbModal) { 
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
    
  }

  open(excelData: any, resultData: ImportExcelResultModel) {
    this.excelData = excelData;
    this.resultData = resultData;
    this.processData(excelData, resultData);
    this.openModal();
  }

  processData(excelData: any, resultData: ImportExcelResultModel){
    this.showingData = []
    for (let i = 0; i < excelData.length; i++) {
      this.showingData.push({
        name: excelData[i]["Name"] ? excelData[i]["Name"] : "global_no-infor",
        result: resultData.data[i]
      })
    }
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  openModal(){
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: this.centerPage,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  close(){
    this.modalReference.close();
  }

  getPercentage(input: number){
    const percent = Math.round(input * 100 / this.resultData.totalElements);
    const result = !isNaN(percent) ? percent : 0;
    return result + "%";
  }

}
