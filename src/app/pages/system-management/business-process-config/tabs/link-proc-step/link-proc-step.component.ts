import { Component, OnInit, SimpleChange, EventEmitter, ViewChild, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ProcStepsLinkModel, AdmstrProcedSectorModel, AdmstrProcedModel } from '../../shared/models/bp.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '../../shared/services/bp.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateComponent } from './create/create.component';

@Component({
  selector: 'link-proc-step',
  templateUrl: './link-proc-step.component.html',
  styleUrls: ['./link-proc-step.component.scss']
})
export class LinkProcStepComponent implements OnInit {
  @Input() admstrProced: AdmstrProcedModel;
  @Input() admstrProcedSector: AdmstrProcedSectorModel;

  showingProcStepsLink: ProcStepsLinkModel[] = [];
  allProcStepsLink: number = 0;
  selectedProcess: any;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { };

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "name";

  @ViewChild(CreateComponent) _actionLinkModal: CreateComponent;


  constructor(public authService: AuthService, private bpService: BPService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChange) {
    this.checkAndLoadData()
  }

  checkAndLoadData(){
    this.page = 1;
    this.searchKey = '';
    if (this.admstrProced.id && this.admstrProcedSector.id) this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.admstrProcedSector.id, this.admstrProced.id, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadData(admstrProcedSectorId: string, admstrProcedId: string, page: number, sort: string, sortBy: string, searchKey: string){
    try {
      this.isShowLoading = true;
      this.bpService.listPagingProcStepsLink(admstrProcedSectorId, admstrProcedId, page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          if (data.content) {
            this.showingProcStepsLink = data.content as ProcStepsLinkModel[];
            this.allProcStepsLink = data.numOfElements;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  openCreateLinkModal(){
    let data = {
      data: null,
      action: "create",
      admstrProcedSector: this.admstrProcedSector,
      admstrProced: this.admstrProced
    }
    console.log(data)
    this._actionLinkModal.open(data)
  }

  openUpdateLinkModal(link: ProcStepsLinkModel) {
    let data = {
      data: link,
      action: "update",
      admstrProcedSector: this.admstrProcedSector,
      admstrProced: this.admstrProced
    }
    this._actionLinkModal.open(data)
  }

  openDeleteLinkModal(link: ProcStepsLinkModel) {

  }

  onActionLink($event){
    console.log($event)
  }

  submitSaveLink(){

  }
}
