import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerGroupModel, LayerListModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';

@Component({
  selector: 'create-layer-modal',
  templateUrl: './create-layer-modal.component.html',
  styleUrls: ['./create-layer-modal.component.scss']
})
export class CreateLayerModalComponent implements OnInit {
  @Output() onSubmit = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('addLayerToGroupModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  groupLayer: LayerGroupModel = new LayerGroupModel;

  showingLayers: LayerListModel[] = [];
  selectionLayers: LayerListModel[] = [];

  isShowLoading: boolean = false;

  constructor(public authService: AuthService, private layerListService: LayerListService, public toast: ToastrService, 
    public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  clickLink(){
    let data = {
      groupLayer: this.groupLayer,
      selectionLayers: this.selectionLayers
    }
    this.isShowLoading = true;
    this.onSubmit.emit(data);
  }

  open(groupLayer:LayerGroupModel) {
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
    this.groupLayer = groupLayer;
    this.page = 1;
    this.searchKey = "";
    this.selectionLayers = [];
    this.showingLayers = [];
    this.isShowLoading = false;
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
    this.isShowLoading = false;
    this.modalReference.close();
  }

  loadGroupData(searchKey: string){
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
      this.toast.error(error.message);
    })
  }

  onCheck(layer: LayerListModel, isChecked: boolean){
    if (isChecked) {
      this.selectionLayers.push(layer)
    } else {
      this.selectionLayers = Basic.removeData(this.selectionLayers, layer);
    }
  }

  checkBox(layer: LayerListModel){
    return this.selectionLayers.some(function(el) {
      return el.id === layer.id;
    }); 
  }

}
