import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DecimalPipe } from '@angular/common';
@Component({
  selector: 'app-economic-table',
  templateUrl: './economic-table.component.html',
  styleUrls: ['./economic-table.component.scss']
})
export class EconomicTableComponent implements OnInit {
  @Input() centerPage:boolean;
  @Input() size: string;

  @ViewChild('economicModal') modal: any;

  title: string = "Ngành nghề kinh doanh";
  data:any[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;

  constructor(
    private translate: TranslateService,
    private modalService: NgbModal,
    ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }


  open(data: any) {
    this.data = data;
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
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }


}
