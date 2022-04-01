import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerListModel } from '@shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { ImageSurveyShow, ImageType } from '../../shared/models/image.model';

@Component({
  selector: 'link-table-mng',
  templateUrl: './link-table-mng.component.html',
  styleUrls: ['./link-table-mng.component.scss']
})
export class LinkTableMngComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;
  @Output() onActionLinkTable = new EventEmitter<object>();
  @ViewChild('linkTableMngModal') modal: any;
  title: string = "field-survey-survey-history-viewer_title_image";
  noImageDisplayTitle: string = "Không tồn tại hình ảnh";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
    
  listImageSurvey: ImageSurveyShow[] = [];
  listImageSurveyShow: ImageSurveyShow[] = [];
  listImageType: ImageType[] = [
    { id: "SELF", code: "SELF", name: "Hình ảnh tại điểm khảo sát" },
    { id: "AROUND", code: "AROUND", name: "Địa vật xung quanh điểm khảo sát" }
  ];

  constructor(
    public translate: TranslateService,
    private modalService: NgbModal,
    private userPermService: UserPermissionService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type)
  }

  open(parentData: any) {
    this.listImageSurvey = parentData.map(element => ({ image: { ...element }, active: false }));
    this.listImageSurveyShow = this.listImageSurvey;
    this.listImageSurveyShow[0].active = true;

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

  onChangeImageType(event) {
    if (!event.id) {
      this.listImageSurveyShow = this.listImageSurvey;
      this.listImageSurveyShow[0].active = true;
    }
    else {
      this.listImageSurveyShow = this.listImageSurvey.filter(element => element.image.imageType.code === event.id);
    }

    if (this.listImageSurveyShow && this.listImageSurveyShow.length > 0) {
      this.deactiveAllImage();
      this.listImageSurveyShow[0].active = true;
    }
  }

  //#region UI Event
  setImageScrollPosition(activeIndex: number) {
    let liTagSize = 120;
    let marginSize = 20;
    let total = 50;
    let margin = liTagSize / 2 + activeIndex * (liTagSize + marginSize);
    return `margin-left: calc(${total}% - ${margin}px)`;
  }

  loadNextImage() {
    if (!this.listImageSurveyShow || this.listImageSurveyShow.length === 0) return;

    const index = this.listImageSurveyShow.findIndex(element => element.active);
    if (index === -1) {
      this.listImageSurveyShow[0].active = true;
    } else if (index === this.listImageSurveyShow.length - 1) {
      this.listImageSurveyShow[this.listImageSurveyShow.length - 1].active = false;
      this.listImageSurveyShow[0].active = true;
    } else {
      this.listImageSurveyShow[index].active = false;
      this.listImageSurveyShow[index + 1].active = true;
    }
  }

  loadPrevImage() {
    if (!this.listImageSurveyShow || this.listImageSurveyShow.length === 0) return;

    const index = this.listImageSurveyShow.findIndex(element => element.active);
    if (index === -1) {
      this.listImageSurveyShow[0].active = true;
    } else if (index === 0) {
      this.listImageSurveyShow[0].active = false;
      this.listImageSurveyShow[this.listImageSurveyShow.length - 1].active = true;
    } else {
      this.listImageSurveyShow[index].active = false;
      this.listImageSurveyShow[index - 1].active = true;
    }
  }

  loadClickedImage(imageUrl) {
    if (!this.listImageSurveyShow || this.listImageSurveyShow.length === 0) return;

    const index = this.listImageSurveyShow.findIndex(element => element.image.fileURL === imageUrl);
    if (index === -1) return;

    this.deactiveAllImage();
    this.listImageSurveyShow[index].active = true;
  }

  deactiveAllImage() {
    for (let index = 0; index < this.listImageSurveyShow.length; index++) {
      this.listImageSurveyShow[index].active = false;
    }
  }

  findActiveImageIndex() {
    const index = this.listImageSurveyShow.findIndex(element => element.active);
    return index;
  }
  //#endregion
}
