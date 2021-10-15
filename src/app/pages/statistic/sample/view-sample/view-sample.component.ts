import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { environment } from '@env/environment';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';

@Component({
  selector: 'view-sample',
  templateUrl: './view-sample.component.html',
  styleUrls: ['./view-sample.component.scss']
})
export class ViewSampleComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;


  @ViewChild('viewSample') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  title: string = "";
  content: any;
  srcUrl: any;
  isCreateModal: boolean = true;
  actionType: string;

  permissionObjId: string;

  constructor(public toast: ToastrService, public translate: TranslateService,
    private reported: ReportService, private modalService: NgbModal,
 ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';


  }

  ngOnInit(): void {
  }


  clickLink() {
    // let form = this.actionFormGroup.value;

    this.onClick.emit();

    this.modalReference.close();
  }


  open(code, name) {
    this.title = name;
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });

    
    // try {
    //   this.reported.getSampleByID(code).subscribe(res => {
    //     console.log(res)


    //   });
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
    // bug
    this.srcUrl = this.reported.getSampleByID(code);

    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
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

  close() {
    this.modalReference.close();
  }

}
