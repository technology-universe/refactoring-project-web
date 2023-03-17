import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { NgbModalRef, NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CreateObjFieldModel, LayerFieldsModel, LayerListModel, } from '@shared/models/layerlist.model';
@Component({
  selector: 'detail-layer-modal',
  templateUrl: './detail-layer-modal.component.html',
  styleUrls: ['./detail-layer-modal.component.scss']
})
export class DetailLayerModalComponent implements OnInit {
  @Input() centerPage: boolean;
  @Input() size: string;
  @ViewChild('detailNgModal') modal:any;
  closeResult: string;
  modalReference: NgbModalRef;
  title: string;
  code_active:string;
  name_active:string;
  isShowProvince: boolean = false;
  isShowDistrict:boolean = false;

  //model
  layer: LayerListModel;

  constructor(
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService
    ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  open(data:any){
    this.layer = data;
    this.openModal();
  }

  openModal() {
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
