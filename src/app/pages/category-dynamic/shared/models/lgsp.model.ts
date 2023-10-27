export class LgspAdmstrProcedSectorModel {
    LinhVucID: string;
    MaLinhVuc : string;
    TenLinhVuc : string;
    PhanLoai: string
}

export class LgspAdmstrProcedModel {
  ThuTucID: string;
  TenThuTuc : string;
  LinhVucID : string;
  SoNgayGiaiQuyet: string
  PhanLoai: string;
}

export class LgspEthnic {
  MADANTOC: string
  TENGOI: string
  PHANLOAI: string
}

export class LgspGender {
  GIOITINH: string
  TENGIOITINH: string
  PHANLOAI: string
}

export class LgspReligion {
  TONGIAO: string
  TENTONGIAO: string
  PHANLOAI: string
}

export class LgspProvince {
  MATINHTHANH: string
  TENTINHTHANH: string
  PHANLOAI: string
}

export class LgspDistrict {
  MAQUANHUYEN: string
  TENQUANHUYEN: string
  MATINHTHANH: string
  PHANLOAI: string
}

export class LgspWard {
  MAPHUONGXA: string
  TENPHUONGXA: string
  MAQUANHUYEN: string
  PHANLOAI: string
}

export class LgspNationality {
  MAQUOCGIA: string
  TEN: string
  PHANLOAI: string
}

export class LgspFileStatus {
  TRANGTHAIHOSO: string
  TENTRANGTHAI: string
  PHANLOAI: string
}

export class LgspLegalDocType {
  MaLoaiVanBan: string
  TenLoaiVanBan: string
  QdBanHanhQdSuaDoi: string
  CoQuanBanHanhQd: string
  NgayBanHanhQd: string
  GhiChu: string
  PhanLoai: string
}

export class LgspAdmstrDocType {
  MaLoaiVanBan: string
  TenLoaiVanBan: string
  ChuVietTat: string
  QdBanHanhQdSuaDoi: string
  NgayBanHanhQd: string
  CoQuanBanHanhQd: string
  PhanLoai: string
}

export class LgspAttachedFileType {
  MaLoaiHoSoDinhKem: string
  TenLoaiHoSoDinhKem: string
  PhanLoai: string
}