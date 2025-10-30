export const CertificateConstant = {
  //PB CERT
  LIST_CERTIFICATE: 'PBCertificate?searchKey={searchKey}',
  LIST_PAGING_CERTIFICATE:
    'PBCertificate/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&certTypeCode={certTypeCode}&statuses={statuses}&actTypeCodes={actTypeCodes}',
  CRUD_CERTIFICATE: 'PBCertificate/{id}',

  //PB LICENSE HISTORY
  LIST_LICENSE_HISTORY: 'PbCertLog?searchKey={searchKey}',
  LIST_PAGING_LICENSE_HISTORY:
    'PbCertLog/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&businessCode={businessCode}&departmentCode={departmentCode}&objClassCode={objClassCode}&actTypeCode={actTypeCode}&certTypeCode={certTypeCode}&admstrProcedId={admstrProcedId}',
  CRUD_LICENSE_HISTORY: 'PbCertLog/{id}',
};
