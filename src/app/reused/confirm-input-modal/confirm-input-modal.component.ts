import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { ActivatedRoute } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { EnterpriseDpiModel } from '@app/shared/models/main.model';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
@Component({
  selector: 'confirm-input-modal',
  templateUrl: './confirm-input-modal.component.html',
  styleUrls: ['./confirm-input-modal.component.scss']
})
export class ConfirmInputModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() type: string;
  @Input() title: string;
  @Input() content: string;
  @Input() centerPage: boolean;
  @Input() size: string;
  @Input() inputValue: string;
  firstInput: string = "";
  data: EnterpriseDpiModel[] = [];
  @Input() companies: any;
  totalData: number = 0;

  page: number;
  pageSize: number = 10;
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "code";
  searchCtrl = new FormControl('');

  @ViewChild('confirmModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;
  readonly SELECTBOX_TITLE: string = "search-widget-selectbox_title_enterprise";


  constructor(private modalService: NgbModal, private activatedRoute: ActivatedRoute, private extendedDataService: ExtendedDataService, private authService: AuthService, public toast: ToastrService, public basicService: BasicService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.searchCtrl.setValue(this.searchKey);
    this.loadData(this.sort, this.sortBy, this.searchKey);
    this.searchCtrl.valueChanges.subscribe((value) => {
      if (value !== this.searchKey) {
        this.searchKey = value;
        this.loadData(this.sort, this.sortBy, this.searchKey);
      }
    });
    if (!this.type) this.type = 'normal'; // type: normal, insert, update, delete
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.inputValue) this.inputValue = '';
    this.firstInput = this.inputValue;
  }

  ngOnChanges(): void {
    this.firstInput = this.inputValue;
  }

  clickLink() {
    let returnData = {
      data: this.confirmData,
      inputValue: Basic.trimAndRemoveDoubleSpace(this.inputValue)
    }
    this.onClick.emit(returnData);
  }
  onSelectCompany($event) {
    this.inputValue = $event.data.code;
  }
  loadData(sort: string, sortBy: string, searchKey: string) {
    this.companies = [];
    this.extendedDataService.getListPagingMinEntDPI(1, sort, sortBy, searchKey)
      .subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          let totalPages = Math.ceil(data.totalElements / data.content.length);

          let requests = [];
          for (let page = 1; page <= totalPages; page++) {
            requests.push(this.extendedDataService.getListPagingMinEntDPI(page, sort, sortBy, searchKey));
          }

          forkJoin(requests).subscribe(responses => {
            responses.forEach(response => {
              let res = response as ApiReturnModel;
              if (res.code == 0) {
                let pageData = res.data as ListPagingModel;
                this.companies.push(...pageData.content.map(company => ({
                  code: company.code,
                  name: company.name
                })));
              }
            });
            this.totalData = this.companies.length;
          });
        } else {
          if (!this.authService.checkInvalidResponse(result)) {
            this.toast.error(result.message);
          }
        }
      }, error => {
        this.toast.error(error.message);
      });
  }

  open(data) {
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
    this.inputValue = this.firstInput;
    this.confirmData = data;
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
