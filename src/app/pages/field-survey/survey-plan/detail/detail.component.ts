// import { Component, OnInit } from "@angular/core";
// import { ActivatedRoute, Router } from "@angular/router";
// import { ApiReturnModel } from "@shared/models/global.model";
// import { AuthService } from "@app/core/services/auth/auth.service";
// import { ToastrService } from "ngx-toastr";
// import { TranslateService } from "@ngx-translate/core";
// import { BasicService } from "@core/services/basic/basic.service";
// import { MainService } from "@core/services/main/main.service";
// import { ObjectFieldModel, BaseEntModel } from "@app/shared/models/main.model";
// import { Basic } from "@core/lib/basic";
// import { BPCertModel } from "@app/pages/major-handling/shared/models/certificate.model";
// import { CertificateService } from "@app/pages/major-handling/shared/services/certificate.service";
// // import { BPCertModel } from '../../shared/models/certificate.model';
// // import { CertificateService } from '../../shared/services/certificate.service';

// @Component({
//   selector: "app-detail",
//   templateUrl: "./detail.component.html",
//   styleUrls: ["./detail.component.scss"],
// })
// export class DetailComponent implements OnInit {
//   code: string = "PBCertificate";
//   subCode: string = "";
//   objFields: ObjectFieldModel[] = [];
//   dataId: string = "";
//   showingData: BPCertModel = new BPCertModel();
//   basicFields: string[] = [
//     "CertType",
//     "CertNumber",
//     "CertAuthority",
//     "CertIssuedDate",
//     "CertExpDate",
//     "ActType",
//     "Active",
//     "Status",
//   ];
//   entFields: string[] = [
//     "BusinessCode",
//     "Name",
//     "AbbrName",
//     "Address",
//     "PhoneNumber",
//     "Email",
//     "LegalRep",
//   ];

//   constructor(
//     private mainService: MainService,
//     private authService: AuthService,
//     private routerService: Router,
//     private activatedRoute: ActivatedRoute,
//     public toast: ToastrService,
//     public basicService: BasicService,
//     public translate: TranslateService,
//     private certService: CertificateService
//   ) {
//     this.activatedRoute.params.subscribe((params) => {
//       this.dataId = params.id;
//     });
//   }

//   ngOnInit(): void {
//     this.loadData(this.dataId);
//   }

//   loadData(id: string) {
//     let rs = {"code":0,"message":"Thành công","data":{"businessCode":"2354","name":"Võ Thị Thơi - HKD Ẩm thực Hương Việt 2","address":"Số 89-91, đường 30 tháng 4, tổ 9 khu 6, phường Phú Hòa, thành phố Thủ Dầu Một, tỉnh Bình Dương","district":{"code":"718","name":"Thành phố Thủ Dầu Một","id":"8eff45e7-b712-4f55-ba0d-08d951a37771"},"ward":{"code":"25750","name":"Phường Phú Hòa","id":"57a7350e-b2d0-4f4d-c1b1-08d951a9ee2d"},"certType":{"code":"GCNDDK","name":"Giấy chứng nhận đủ điều kiện","objClass":"PBCertType","id":"f72bf01a-533a-4f34-aec2-68577e47d280"},"certNumber":"15/GP-PKT","certAuthority":"Sở Công thương","certIssuedDate":"2017-01-12","certExpDate":"2017-01-12","active":{"code":"1","name":"Đang kích hoạt","objClass":"BaseActive","styleUI":"{\"textColor\":\"#ffffff\",\"backgroundColor\":\"#25be3a\"}"},"status":{"code":"1","name":"Còn hạn","objClass":"PBCertificate"},"statusUpdAt":"2022-01-18 14:17:24","createdAt":"2022-01-18 14:17:24","updatedAt":"2022-01-18 14:17:24","id":"a09fbd0c-1219-4cc8-92d8-04fafb3b0060"}}
//     let result = rs as ApiReturnModel;
//     if (result.code == 0) {
//       this.showingData = result.data;
//       this.loadObjFields();
//     } else {
//       if (!this.authService.checkInvalidResponse(result))
//         this.toast.error(result.message);
//     }

//     // this.certService.readPBCert(id).subscribe(
//     //   (rs) => {
//     //     let result = rs as ApiReturnModel;
//     //     if (result.code == 0) {
//     //       this.showingData = result.data;
//     //       this.loadObjFields();
//     //     } else {
//     //       if (!this.authService.checkInvalidResponse(result))
//     //         this.toast.error(result.message);
//     //     }
//     //   },
//     //   (error) => {
//     //     this.toast.error(error.message);
//     //   }
//     // );
//   }

//   loadObjFields() {
//     let rs = {"code":0,"message":"Thành công","data":[{"code":"Id","name":"Id giấy chứng nhận/giấy phép","nameEn":"Id","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","codeOnDb":"Id","seqNum":1,"required":2,"allowStatistic":2,"id":"bdf9d45d-de80-4ff3-a264-2819ed202d3e"},{"code":"BusinessCode","name":"Mã doanh nghiệp","nameEn":"BusinessCode","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"InputText","codeOnDb":"BusinessCode","seqNum":2,"required":3,"allowStatistic":2,"id":"9128c477-3a0a-43db-af86-ed8d4838a255"},{"code":"Name","name":"Tên doanh nghiệp","nameEn":"Name","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Name","seqNum":3,"required":2,"allowStatistic":2,"id":"7d138b2f-8bb6-4b90-bb3a-91dd8920e8de"},{"code":"AbbrName","name":"Tên viết tắt","nameEn":"AbbrName","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"AbbrName","seqNum":4,"required":2,"allowStatistic":2,"id":"5e4d87cb-7f5a-4c5b-9481-91f86ece0a1f"},{"code":"Address","name":"Địa chỉ","nameEn":"Address","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Address","seqNum":5,"required":2,"allowStatistic":2,"id":"f95a4f75-0df5-48ee-922e-f7ba434f4105"},{"code":"District","name":"Huyện/thị xã/thành phố","nameEn":"District","dataType":"District","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"District","seqNum":7,"required":2,"allowStatistic":1,"id":"743a042d-cd59-46af-b940-48d6ff72dfe4"},{"code":"Ward","name":"Phường/xã/thị trấn","nameEn":"Ward","dataType":"Ward","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Ward","seqNum":9,"required":2,"allowStatistic":2,"id":"995319ef-4784-48e6-a06c-d1fec0661972"},{"code":"PhoneNumber","name":"Số điện thoại liên hệ","nameEn":"PhoneNumber","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"PhoneNumber","seqNum":10,"required":2,"allowStatistic":2,"id":"16986fff-aba9-4748-a27b-ffb5d0cc6d2c"},{"code":"Email","name":"Địa chỉ Email liên hệ","nameEn":"Email","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"Email","seqNum":11,"required":2,"allowStatistic":2,"id":"36757b19-31a7-47d5-acf8-d2a2e05808f7"},{"code":"LegalRep","name":"Người đại diện theo pháp luật","nameEn":"LegalRep","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"LegalRep","seqNum":12,"required":2,"allowStatistic":2,"id":"722b91e4-0bc8-4793-9add-9305279bf1de"},{"code":"CertType","name":"Loại giấy chứng nhận/giấy phép","nameEn":"CertType","dataType":"ObjType","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{MainApiURL}/ObjType/byObjClass/PBCertType","componentUI":"Combobox(SingleChoice)","codeOnDb":"CertType","seqNum":14,"required":3,"allowStatistic":1,"id":"18ee2a5f-5e9d-44bc-b8d1-88a5045c7cff"},{"code":"CertNumber","name":"Số giấy chứng/giấy phép","nameEn":"CertNumber","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"InputText","codeOnDb":"CertNumber","seqNum":15,"required":3,"allowStatistic":2,"id":"bb9cdb45-63fd-4061-8a93-00daf48b9437"},{"code":"CertAuthority","name":"Cơ quan ban hành giấy chứng nhận/giấy phép","nameEn":"CertAuthority","dataType":"string","allowShare":1,"objClassCode":"PBCertificate","componentUI":"InputText","codeOnDb":"CertAuthority","seqNum":16,"required":0,"allowStatistic":2,"id":"ecd503fa-b520-40cf-81f4-2f46167a9131"},{"code":"CertIssuedDate","name":"Ngày ban hành giấy chứng nhận/giấy phép","nameEn":"CertIssuedDate","dataType":"Date","allowShare":1,"objClassCode":"PBCertificate","componentUI":"Calendar(Date)","codeOnDb":"CertIssuedDate","seqNum":17,"required":0,"allowStatistic":2,"id":"a15fc44f-ac2c-4808-afab-b016bd3dd339"},{"code":"CertExpDate","name":"Ngày hết hạn giấy chứng nhận/giấy phép","nameEn":"CertExpDate","dataType":"Date","allowShare":1,"objClassCode":"PBCertificate","componentUI":"Calendar(Date)","codeOnDb":"CertExpDate","seqNum":18,"required":0,"allowStatistic":2,"id":"1d28499a-3659-4b6c-9d58-68d081d726aa"},{"code":"ActType","name":"Loại cấp phép","nameEn":"ActType","dataType":"ObjType","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{MainApiURL}/ObjType/byObjClass/PBActType","componentUI":"Combobox(SingleChoice)","codeOnDb":"ActType","seqNum":20,"required":3,"allowStatistic":1,"id":"b6cc4610-c0f1-431b-b0ab-8cecb0926cda"},{"code":"Active","name":"Tình trạng kích hoạt","nameEn":"Active","dataType":"BaseStatus","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{SystemApiURL}/SysStatus/byObjClass/BaseActive","componentUI":"Combobox(SingleChoice)","codeOnDb":"Active","seqNum":22,"required":3,"allowStatistic":0,"id":"f48bd835-d74f-41a4-a6de-c3d69ae74d64"},{"code":"CreatedAt","name":"Thời điểm tạo","nameEn":"CreatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"CreatedAt","seqNum":23,"required":2,"allowStatistic":2,"id":"22e2bbc0-64fe-445a-b23c-6a07ec9c046a"},{"code":"UpdatedAt","name":"Thời điểm cập nhật","nameEn":"UpdatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"UpdatedAt","seqNum":24,"required":2,"allowStatistic":2,"id":"1cddcc0a-182c-403c-afe6-ea47a8aca312"},{"code":"Status","name":"Trạng thái","nameEn":"Status","dataType":"BaseStatus","allowShare":1,"objClassCode":"PBCertificate","apiURL":"{SystemApiURL}/SysStatus/byObjClass/PBCertificate","componentUI":"Combobox(SingleChoice)","codeOnDb":"Status","seqNum":26,"required":3,"allowStatistic":1,"id":"dbef63c6-0c35-488a-8164-c074bd23280a"},{"code":"StatusUpdAt","name":"Thời điểm trạng thái","nameEn":"StatusUpdAt","dataType":"DateTime","allowShare":1,"objClassCode":"PBCertificate","componentUI":"TextView","codeOnDb":"StatusUpdAt","seqNum":27,"required":2,"allowStatistic":2,"id":"1e89adc6-3e1b-4600-a6f3-49d8e0ff03fb"}]}
//     let result = rs as ApiReturnModel;
//     if (result.code == 0) {
//       this.objFields = result.data;
//       this.setValue();
//     } else {
//       if (!this.authService.checkInvalidResponse(result))
//         this.toast.error(result.message);
//     }

//     // this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
//     //   (rs) => {
//     //     let result = rs as ApiReturnModel;
//     //     if (result.code == 0) {
//     //       this.objFields = result.data;
//     //       this.setValue();
//     //     } else {
//     //       if (!this.authService.checkInvalidResponse(result))
//     //         this.toast.error(result.message);
//     //     }
//     //   },
//     //   (error) => {
//     //     this.toast.error(error.message);
//     //   }
//     // );
//   }

//   setValue() {
//     for (let item of this.objFields) {
//       for (const [key, value] of Object.entries(this.showingData)) {
//         if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
//       }
//     }
//   }

//   renderTableNameByCode(code: string) {
//     let objField = new ObjectFieldModel();
//     for (let field of this.objFields) {
//       if (field.code.toLowerCase() === code.toLowerCase()) {
//         objField = field;
//         break;
//       }
//     }
//     if (objField.name) return objField.name;
//     else return code;
//   }

//   checkToShow(type: string, field: string) {
//     if (type == "ent") {
//       if (this.entFields.includes(field)) return true;
//       else return false;
//     }
//     if (type == "basic") {
//       if (this.basicFields.includes(field)) return true;
//       else return false;
//     }
//   }

//   back() {
//     this.basicService.backToPreviousPage(`major-handling/certificate`);
//   }

//   formatDateTime(date: string) {
//     return Basic.formatDateTime(date);
//   }
// }

import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { MainService } from "@core/services/main/main.service";
import { ObjectFieldModel, BaseEntModel } from "@app/shared/models/main.model";

import { InspectionPlanModel } from "@app/pages/inspection/shared/models/plan.model";
import { PlanService } from "@app/pages/inspection/shared/services/plan.service";
// import { InspectionPlanModel } from '../../shared/models/plan.model';
// import { PlanService } from '../../shared/services/plan.service';

@Component({
  selector: "app-detail",
  templateUrl: "./detail.component.html",
  styleUrls: ["./detail.component.scss"],
})
export class DetailComponent implements OnInit {
  code: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel();
  notShowingFields: string[] = ["Id", "Targets", "FinishTargets"];
  targets: BaseEntModel[] = [];
  finishTargets: string[] = [];

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private planService: PlanService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    this.loadData(this.dataId);
  }

  loadData(id: string) {
    console.log("detail-id: ", id);

    let rs = {"code":0,"message":"Thành công","data":{"targets":[{"code":"0301225328-014","name":"CHI NHÁNH CÔNG TY CỔ PHẦN BÔNG VIỆT NAM TẠI BÌNH DƯƠNG","businessCode":"PB04040087911","businessName":"Chi nhánh Công ty Cổ Phần Bông Việt Nam tại Bình Dương","businessAddress":"Khu phố 2, phường Thới Hòa, thị xã Bến Cát, tỉnh Bình Dương","economicSectors":[],"shapeCoords":"595756.7992,1225669.5834","id":"082df632-89ac-4a5f-8ca5-002c0e28f7c9","address":"9-1","note":"211129_122836_271-0-0-Banghieu-MD36.png.png, 211129_122846_997-0-0-Truso-MD36.png.png,","createdAt":"2021-12-17 22:23:07"},{"code":"302536319","name":"Công Ty Cổ Phần Sản Xuất Hương Liệu Ếch Vàng","businessCode":"302536319","businessName":"Công Ty Cổ Phần  Sản Xuất Hương Liệu Ếch Vàng","businessAddress":"Số 31, đường số 8, khu công nghiệp Việt Nam - Singapore, khu phố Bình Đán, phường Bình Hòa, thành phố Thuận An, tỉnh Bình Dương","economicSectors":[],"shapeCoords":"606920.0852,1208905.2976","id":"b0a4c49e-abcc-4532-9fe7-006c108569b3","address":"Số 31, đường số 8, khu công nghiệp Việt Nam - Singapore, khu phố Bình Đán, phường Bình Hòa, thành phố Thuận An, tỉnh Bình Dương","note":"211127_130410_601-0-0-Banghieu-MD36.png.png, 211127_130332_190-0-0-Truso-MD36.png.png,","statusUpdAt":"2022-01-20 14:19:16","createdAt":"2021-12-26 14:38:24","updatedAt":"2022-01-20 14:19:16"}],"finishTargets":[],"code":"2021","objects":{"code":"ENTER","name":"Doanh nghiệp","objClass":"InspectionObjects","id":"d5f3ed80-5cce-45fe-ae8a-b2ca623340aa"},"fields":{"code":"W16","name":"Khoa học, công nghệ","lgspId":"10662","syncStatus":"1","syncDate":"8/2/2021 12:00:00 AM","id":"d4a7dd70-aa02-4e1a-1749-08d95566f30e"},"type":{"code":"INSPEC","name":"Thanh tra","objClass":"InspectionType","id":"108e222c-2bb5-4557-a1ea-6a717f805d3e"},"period":"Quý I","start":"2021-12-23","end":"2021-12-31","implementAgency":{"code":"THTRA","name":"Thanh tra Sở","objClass":"InspectionImplAgency","id":"dac7b5fa-9f25-4cc0-87c0-2223c7ab54b3"},"coordinatingAgency":{"code":"TEST","name":"Thử nghiệm","objClass":"InspectionCoordinateAgency","id":"05294fc2-96d0-400a-a80e-a908ce29ef3d"},"content":"Thử nghiệm","note":"Thử nghiệm","id":"bb0ec457-1e55-4b98-3e49-08d9d1c340c2","createdAt":"2022-01-07 16:51:18","updatedAt":"2022-01-21 14:43:38"}}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.showingData = result.data;
      this.targets = this.showingData["targets"]
        ? this.showingData["targets"]
        : [];
      this.finishTargets = this.showingData["finishTargets"]
        ? this.showingData["finishTargets"]
        : [];
      this.loadObjFields();
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }

    // this.planService.readInspectionPlan(id).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.showingData = result.data;
    //       this.targets = this.showingData["targets"]
    //         ? this.showingData["targets"]
    //         : [];
    //       this.finishTargets = this.showingData["finishTargets"]
    //         ? this.showingData["finishTargets"]
    //         : [];
    //       this.loadObjFields();
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  loadObjFields() {
    let rs = {"code":0,"message":"Thành công","data":[{"code":"Id","name":"Id kế hoạch thanh tra","nameEn":"Id","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","codeOnDb":"Id","seqNum":1,"required":2,"allowStatistic":0,"preventEdit":1,"validateRegex":"UUID","id":"e92e8a8c-1681-4eba-9932-b7b55d453d11"},{"code":"Targets","name":"Đối tượng được thanh tra","nameEn":"Targets","dataType":"List<BaseEnt>","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/BaseEnt/selectbox","componentUI":"Combobox(MultiChoice)","codeOnDb":"Targets","seqNum":2,"required":3,"allowStatistic":0,"preventEdit":0,"id":"be8736ac-5b45-41e9-bfd4-3a4944bd2fe3"},{"code":"FinishTargets","name":"Đối tượng đã được thanh tra","nameEn":"FinishTargets","dataType":"List<string>","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextView","codeOnDb":"FinishTargets","seqNum":3,"required":0,"allowStatistic":0,"preventEdit":1,"id":"5f06773b-f7de-492f-9b7d-e04673467b44"},{"code":"Code","name":"Mã thanh tra kiểm tra","nameEn":"Code","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"InputText","codeOnDb":"Code","seqNum":4,"required":3,"allowStatistic":0,"preventEdit":0,"maxSize":255,"validateRegex":"CODE","id":"ec068df0-555a-459f-8ec5-ead839285ada"},{"code":"Objects","name":"Đối tượng","nameEn":"Objects","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/InspectionObjects","componentUI":"Combobox(SingleChoice)","codeOnDb":"Objects","seqNum":6,"required":0,"allowStatistic":1,"preventEdit":0,"id":"a650eaa3-2f46-4860-a1aa-4cdc181d8579"},{"code":"Fields","name":"Lĩnh vực","nameEn":"Fields","dataType":"AdmstrProcedSector","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/AdmstrProcedSector","componentUI":"Combobox(SingleChoice)","codeOnDb":"Fields","seqNum":8,"required":3,"allowStatistic":0,"preventEdit":0,"id":"5125267a-6c1c-47e9-8402-b39fb233f13a"},{"code":"Type","name":"Loại hình (hình thức) kiểm tra","nameEn":"Type","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/InspectionType","componentUI":"Combobox(SingleChoice)","codeOnDb":"Type","seqNum":10,"required":3,"allowStatistic":1,"preventEdit":0,"id":"0cfc99a4-962a-4f17-b6db-605da8440650"},{"code":"Period","name":"Thời kỳ kiểm tra","nameEn":"Period","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"InputText","codeOnDb":"Period","seqNum":11,"required":3,"allowStatistic":0,"preventEdit":0,"maxSize":255,"id":"035c7166-3aa9-4cd3-9e1a-4bd8a0b538a0"},{"code":"Start","name":"Thời gian bắt đầu kiểm tra","nameEn":"Start","dataType":"Date","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"Calendar(Date)","codeOnDb":"Start","seqNum":12,"required":0,"allowStatistic":0,"preventEdit":0,"validateRegex":"DATE","id":"b4bd45e8-40b0-4708-a80f-cbab27bd041e"},{"code":"End","name":"Thời gian kết thúc kiểm tra","nameEn":"End","dataType":"Date","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"Calendar(Date)","codeOnDb":"End","seqNum":13,"required":0,"allowStatistic":0,"preventEdit":0,"validateRegex":"DATE","id":"243b5365-e4b2-46da-8290-4312e71da064"},{"code":"ImplementAgency","name":"Đơn vị thực hiện","nameEn":"ImplementAgency","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/InspectionImplAgency","componentUI":"Combobox(SingleChoice)","codeOnDb":"ImplementAgency","seqNum":15,"required":0,"allowStatistic":1,"preventEdit":0,"id":"aae4f4fc-9e37-476c-b636-50b5afe05354"},{"code":"CoordinatingAgency","name":"Cơ quan phối hợp","nameEn":"CoordinatingAgency","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/CoordinateAgency","componentUI":"Combobox(SingleChoice)","codeOnDb":"CoordinatingAgency","seqNum":17,"required":0,"allowStatistic":1,"preventEdit":0,"id":"7822f5c2-c72a-4d93-9bc9-f29c398c32ce"},{"code":"Content","name":"Nội dung","nameEn":"Content","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"InputText","codeOnDb":"Content","seqNum":18,"required":0,"allowStatistic":0,"preventEdit":0,"maxSize":255,"id":"2883f8e8-76c4-4b16-9ba7-08267937b906"},{"code":"Note","name":"Ghi chú","nameEn":"Note","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextArea","codeOnDb":"Note","seqNum":19,"required":0,"allowStatistic":0,"preventEdit":0,"maxSize":255,"id":"8f667ab9-ee47-4b9d-bebd-0a6b8b9d4dee"},{"code":"CreatedAt","name":"Thời điểm tạo","nameEn":"CreatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextView","codeOnDb":"CreatedAt","seqNum":20,"required":2,"allowStatistic":0,"preventEdit":1,"validateRegex":"DATE_TIME","id":"cf5f78d0-5c81-4e13-94ea-1e4c3bb6ba87"},{"code":"UpdatedAt","name":"Thời điểm cập nhật","nameEn":"UpdatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextView","codeOnDb":"UpdatedAt","seqNum":21,"required":2,"allowStatistic":0,"preventEdit":1,"validateRegex":"DATE_TIME","id":"05220383-a117-4931-8948-b23c83418e22"}]}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.objFields = result.data;
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }
  
    // this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.objFields = result.data;
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  back() {
    this.basicService.backToPreviousPage(`inspection/plan`);
  }

  isFinishInsp(businessCode: string) {
    if (this.finishTargets.includes(businessCode)) return true;
    else return false;
  }
}
