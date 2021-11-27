import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'module-graph',
  templateUrl: './module-graph.component.html',
  styleUrls: ['./module-graph.component.scss']
})
export class ModuleGraphComponent implements OnInit {
  data: any = null;
  // link: any = null;

  // @Output() onClick = new EventEmitter<object>();

  @Input() size: string;

  // fileCode: string;
  // fileName: string;
  // yearReport: number;

  @ViewChild('saveSampleModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  // actionFormGroup: FormGroup;
  // isCreateModal: boolean = true;
  actionType: string;
  // isDisabled: boolean = true;
  // permissionObjId: string;
  // selectionYear: number = null;
  // years: any[] = [];
  constructor(public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {

  }




  clickLink() {
    // let form = this.actionFormGroup.value;

    // this.onClick.emit();

    this.modalReference.close();
  }

  open(data) {
    // this.actionFormGroup.reset();
    // this.node=node;
    this.data=data;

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
