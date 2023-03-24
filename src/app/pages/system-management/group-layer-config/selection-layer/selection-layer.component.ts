import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import { LayerGroupModel, ActionLayerGroupModel, CreateLayerGroupModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'selection-layer',
  templateUrl: './selection-layer.component.html',
  styleUrls: ['./selection-layer.component.scss']
})
export class SelectionLayerComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @Output() onSelectedGroup = new EventEmitter<LayerGroupModel>();

  listGroups: LayerGroupModel[] = [];
  filterGroup:LayerGroupModel[] = [];
  totalGroups: number = 0;
  selectedGroupId: string = "";
  selectedGroup: LayerGroupModel = new LayerGroupModel;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "seqNum";
  //delete modal
  title: string = "group_layer-delete_title";
  subTitle: string = "group_layer-delete_subtitle";
  modalType: string= "delete";


  constructor(private authService: AuthService, 
    public routerService: Router,
    public activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public translate: TranslateService, private basicService: BasicService, private layerListService: LayerListService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        // this.sort = data.sort ? data.sort : "asc";
        // this.sortBy = data.sortBy ? data.sortBy : "seqNum";
      })
    }

  ngOnInit(): void {
    this.loadData();
  }

  subscribeOnActionSuccess(group: LayerGroupModel){
    this.selectedGroup = group;
    this.selectedGroupId = group.id;
    this.loadData();
  }

  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // },{
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });
      
  }

  loadData(){
    this.layerListService.getListShowByGroup('').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listGroups = result.data as LayerGroupModel[];
        this.filterGroup = this.listGroups;
        for (let grp of this.listGroups) {
          if (this.selectedGroupId && this.selectedGroupId == grp.id)  this.selectedGroup = grp;
          if (!grp.isFolder) this.listGroups = Basic.removeObj(this.listGroups, grp);
        }
        this.totalGroups = this.listGroups.length;
        
        if (this.listGroups[0] && !this.selectedGroup.id) {
          this.selectedGroup = this.listGroups[0];
          this.selectedGroupId = this.selectedGroup.id;
        }
        this.onSelectedGroup.emit(this.selectedGroup);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
    this.changeUrl();
  }

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
    // this.loadData(this.searchKey);
  }

  onSelect(group: LayerGroupModel){
    this.selectedGroup = group;
    this.selectedGroupId = group.id;
    this.onSelectedGroup.emit(group);
  }

  async search($event){
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string).toLowerCase();
    this.filterGroup = await this.getListLayer();
    if(this.filterGroup.length == 0){
      return;
    }
    this.onSelect(this.filterGroup[0]);
  }

  async getListLayer(){
    return this.listGroups.filter(item=>{
      return this.removeAccents(item.layerName).toLowerCase().includes(this.removeAccents(this.searchKey)) || this.removeAccents(item.code).toLowerCase().includes(this.removeAccents(this.searchKey))
    });
  }
  removeAccents(str:string) {
    var AccentsMap = [
      "aàảãáạăằẳẵắặâầẩẫấậ",
      "AÀẢÃÁẠĂẰẲẴẮẶÂẦẨẪẤẬ",
      "dđ", "DĐ",
      "eèẻẽéẹêềểễếệ",
      "EÈẺẼÉẸÊỀỂỄẾỆ",
      "iìỉĩíị",
      "IÌỈĨÍỊ",
      "oòỏõóọôồổỗốộơờởỡớợ",
      "OÒỎÕÓỌÔỒỔỖỐỘƠỜỞỠỚỢ",
      "uùủũúụưừửữứự",
      "UÙỦŨÚỤƯỪỬỮỨỰ",
      "yỳỷỹýỵ",
      "YỲỶỸÝỴ"    
    ];
    for (var i=0; i<AccentsMap.length; i++) {
      var re = new RegExp('[' + AccentsMap[i].substr(1) + ']', 'g');
      var char = AccentsMap[i][0];
      str = str.replace(re, char);
    }
    return str;
  }
}
