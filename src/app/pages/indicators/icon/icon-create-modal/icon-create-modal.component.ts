import {
  Component,
  Output,
  OnInit,
  TemplateRef,
  ViewChild,
  EventEmitter,
} from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';

import { IconModel } from '../../shared/models/icon.model';
import { IconService } from '../../shared/services/icon.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-icon-create-modal',
  templateUrl: './icon-create-modal.component.html',
  styleUrls: ['./icon-create-modal.component.scss'],
})
export class IconCreateModalComponent implements OnInit {
  @ViewChild('modalIcon')
  private modalContent: TemplateRef<IconCreateModalComponent>;
  private modalRef: NgbModalRef;
  @Output() passEntry: EventEmitter<any> = new EventEmitter();
  @Output() onSubmitSuccess: EventEmitter<any> = new EventEmitter();

  iconId: string;
  fileType: string = 'Indicator';

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  iconDetail: IconModel;

  isShow: boolean;
  isUpload: boolean;

  reports: ReportModel[] = [];

  file: File;

  constructor(
    private modalService: NgbModal,
    private iconService: IconService,
    public reportService: ReportService,
    private _cookieService: CookieService,
    private http: HttpClient,
    public toast: ToastrService,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadReport();
    this.resetForm();
  }

  resetForm() {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      type: new FormControl('1'),
      reportId: new FormControl(''),
      description: new FormControl(''),
      path: new FormControl(''),
      show: new FormControl(''),
    });
    this.isShow = true;
    this.isUpload = false;
    this.iconDetail = undefined;
    this.file = undefined;
    if (this.reports.length > 0) {
      this.actionFormGroup.patchValue({
        reportId: this.reports[0].reportId,
      });
    }
  }

  open() {
    this.resetForm();
    this.modalRef = this.modalService.open(this.modalContent);
    this.modalRef.result.then();
  }

  close() {
    this.modalRef.close();
  }

  get id() {
    return this.actionFormGroup.get('id');
  }

  get icon() {
    return this.actionFormGroup.get('icon');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadReport() {
    try {
      const result = <ApiReturnModel>(
        await this.reportService.getList().toPromise()
      );
      if (result.code == 0) {
        this.reports = result.data;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>(
        await this.iconService.getDetail(this.iconId).toPromise()
      );
      if (result.code == 0) {
        this.iconDetail = result.data;

        this.actionFormGroup.setValue({
          id: this.iconDetail.id,
          type: this.iconDetail.type,
          reportId: this.iconDetail.type,
          description: this.iconDetail.description,
          path: this.iconDetail.path ?? '',
          show: this.iconDetail.show,
        });

        if (this.iconDetail.show == '0') {
          this.isShow = false;
        } else {
          this.isShow = true;
        }
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  toggleShow() {
    this.isShow = !this.isShow;
  }

  async submit() {
    if (
      !(
        this.file ||
        this.iconDetail ||
        this.actionFormGroup.controls.path.value
      )
    ) {
      this.toast.error('Hình ảnh biểu tượng là bắt buộc');
      return;
    }

    const form = this.actionFormGroup.value;
    let data = form as IconModel;
    data.fileName = this.isUpload ? this.file.name : null;
    data.fileContentType = this.isUpload ? this.file.type : null;
    data.show = this.isShow ? '1' : '0';
    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          type: data.type,
          reportId: data.reportId,
          report: { id: data.reportId },
          description: data.description,
          fileName: data.fileName,
          fileContentType: data.fileContentType,
          path: data.path,
          show: data.show,
        };

        const result = <ApiReturnModel>(
          await this.iconService.create(reqObjectData).toPromise()
        );
        if (result.code == 0) {
          this.iconDetail = result.data;
          this.iconId = this.iconDetail.id;

          this.uploadFile(this.iconDetail);
          this.onSubmitSuccess.emit();
          this.toast.success(this.translate.instant('create-success'));
          this.close();
        } else {
          this.toast.error(result.message);
        }
      } catch (error) {
        this.toast.error(error.message);
      }
    } else {
      // Cập nhật
      try {
        data['report'] = { id: data.reportId };
        this.iconService.update(data).subscribe(
          (rs) => {
            const result = rs as ApiReturnModel;
            if (result.code == 0) {
              const data = result.data;
              this.toast.success(this.translate.instant('update-success'));
              this.uploadFile(data);
              this.onSubmitSuccess.emit();
              this.close();
            } else {
              this.toast.error(result.message);
            }
          },
          (error) => {
            this.toast.error(error.message);
          }
        );
      } catch (error) {
        this.toast.error(error.message);
      }
    }
  }

  onFileClick($event) {
    $event.target.value = '';
  }

  onFileSelected($event) {
    const file = $event.target.files[0] as File;
    if (!file.type.startsWith('image/')) {
      this.toast.error('Vui lòng chọn file hình ảnh');
      return;
    }

    if (file.size > 10_000_000) {
      this.toast.error('Vui lòng chọn file hình ảnh dung lượng nhỏ hơn 10MB');
      return;
    }

    const img = new Image();
    img.src = window.URL.createObjectURL(file);
    img.onerror = (error) => {
      this.toast.error('Vui lòng chọn file hình ảnh');
    };
    img.onload = () => {
      // var width = img.naturalWidth,
      //   height = img.naturalHeight;
      // window.URL.revokeObjectURL(img.src);
      this.file = file;
      this.isUpload = true;
    };
  }

  onFileDelete() {
    this.iconDetail = undefined;
    this.actionFormGroup.controls.path.setValue('');
    this.file = null;
    this.isUpload = false;
  }

  uploadFile(data?) {
    if (this.isUpload && this.iconId) {
      const token = this._cookieService.get(CacheConst.USER_TOKEN);
      // const mainApiUrl = environment.MAIN_API_URL;
      const systemApiUrl = environment.SYSTEM_API_URL;

      const headers = new HttpHeaders({
        Authorization: 'Bearer ' + token,
      });
      const formData = new FormData();
      formData.append('FileType', this.fileType);
      formData.append('Files', this.file);

      const url = systemApiUrl
        .concat(Constant.UPLOAD_DOC_FILE_OLD)
        .replace('{id}', this.iconId);
      this.http.post(url, formData, { headers: headers }).subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const file = result.data[0];
            data.fileName = file.fileName;
            data.path = file.downloadFileURI;

            this.iconService.update(data).subscribe(
              (rs) => {
                const result = rs as ApiReturnModel;
                if (result.code == 0) {
                  this.passEntry.emit();
                } else {
                  this.toast.error(result.message);
                }
              },
              (error) => {
                this.toast.error(error.message);
              }
            );

            this.toast.success(
              this.translate.instant('indicator-icon-upload-success')
            );
          }
        },
        (error) => {
          this.toast.error(
            this.translate.instant('indicator-icon-upload-fail')
          );
        }
      );
    }
  }
}
