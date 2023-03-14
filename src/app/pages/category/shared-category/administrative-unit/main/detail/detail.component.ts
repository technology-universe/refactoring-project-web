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
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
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
  administrativeDetail: {
    code:string;
    name:string;
    province:{
      code:string;
      name:string;
    };
    district:{
      code:string;
      name:string;
    };
  }

  constructor(
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService
    ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  open(data:any, active:string){
    this.administrativeDetail = data;
    switch(active){
      case 'province':
        this.title = 'category-province'
        this.code_active = 'category-province-code';
        this.name_active = 'category-province-name';
        this.isShowProvince= false;
        this.isShowDistrict = false;
        break;
      case 'district':
        this.title = 'category-district'
        this.code_active = 'category-district-code';
        this.name_active = 'category-district-name';
        this.isShowProvince= true;
        this.isShowDistrict = false;
        break;
      case 'ward':
        this.title = 'category-ward'
        this.code_active = 'category-ward-code';
        this.name_active = 'category-ward-name';
        this.isShowProvince= false;
        this.isShowDistrict = true;
        break;
      default: break;
    }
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
