import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleModel } from '../../shared/sharemodles/sample.model';

@Component({
  selector: 'view-sample',
  templateUrl: './view-sample.component.html',
  styleUrls: ['./view-sample.component.scss']
})
export class ViewSampleComponent implements OnInit {
  @Input() size: string;

  @ViewChild('viewSample') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;
  isLoading: boolean = true;
  title: string = "";
  content: any;
  srcUrl: string = "";
  isCreateModal: boolean = true;
  actionType: string;
  permissionObjId: string;

  sampleData: SampleModel = new SampleModel;

  constructor(public toast: ToastrService, public translate: TranslateService,
    private reportService: ReportService, private modalService: NgbModal,
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';


  }

  ngOnInit(): void {
  }

  contentLoaded() {
    this.isLoading = false;
  }

  open(sample: SampleModel) {
    this.isLoading=true;
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.sampleData = sample;
    this.title = sample.name;
    this.srcUrl = this.reportService.returnSampleReportUrl(this.sampleData.url)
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

  close() {
    this.modalReference.close();
    this.isLoading=false;
  }
}
