import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { EnterpriseService } from '@app/pages/category/shared/services/enterprise.service';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { AnyARecord } from 'dns';
@Component({
  selector: 'app-detail-confirmreport',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;

  showData:any;
  header:any[] = [];
  statusUI:any;
  @ViewChild('actionModal') modal: any;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  statusList:any[] = [
    {
      code: 0,
      class:'badge badge-pill badge-bg-warning'
    },
    {
      code: 1,
      class:'badge badge-pill badge-bg-success'
    },
    {
      code: 2,
      class:'badge badge-pill badge-bg-danger'
    }
  ]
  constructor(
    private modalService: NgbModal,
    private translate: TranslateService,
    private authService: AuthService,) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  open(post:any, header:any) {
    this.showData = post;
    this.header = header;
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

  returnData(code:string){
    if(code != 'status'){
      let obj = this.showData[code] ? this.showData[code] : '';
      if (obj instanceof Object) {
        return obj.name;
      }
      return obj;
    }else{
      this.statusUI = JSON.parse(this.showData[code].styleUI);
      return this.showData[code] ? this.showData[code] : '';
    }
  }
}
