import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerGroupModel, ActionLayerGroupModel, CreateLayerGroupModel, LayerListModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';

@Component({
  selector: 'add-layer-modal',
  templateUrl: './add-layer-modal.component.html',
  styleUrls: ['./add-layer-modal.component.scss']
})
export class AddLayerModalComponent implements OnInit {
  @Output() onSubmit = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('addLayerToGroupModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  groupLayerId: string;

  showingLayers: LayerListModel[] = [];
  selectionLayers: LayerListModel[] = [];

  constructor(public authService: AuthService, private layerListService: LayerListService, public toast: ToastrService, 
    public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  clickLink(){
    let data = {
      groupLayerId: this.groupLayerId,
      selectionLayers: this.selectionLayers
    }
    this.onSubmit.emit(data);
  }

  open(groupLayerId: string) {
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
    this.groupLayerId = groupLayerId;
    this.page = 1;
    this.searchKey = "";
    this.selectionLayers = [];
    this.showingLayers = [];
    this.loadGroupData("");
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

  loadGroupData(searchKey: string){
    try {
      this.layerListService.getListByGroup(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let listGroups = result.data as LayerGroupModel[];
          for (let grp of listGroups) {
            if (!grp.isFolder) this.showingLayers = grp.childrend;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onCheck(layer: LayerListModel, isChecked: boolean){
    if (isChecked) {
      this.selectionLayers.push(layer)
    } else {
      this.selectionLayers = Basic.removeData(this.selectionLayers, layer);
    }
  }

  // search($event){
  //   this.page = 1;
  //   this.searchKey = $event.search_string;
  //   this.loadData(this.searchKey, this.groupPermissionId);
  // }

  checkBox(layer: LayerListModel){
    return this.selectionLayers.some(function(el) {
      return el.id === layer.id;
    }); 
  }

}
