export class ControlBase<T> {
  value: T;
  key: string;
  label: string;
  isValidate: boolean;
  order: number;
  controlType: string;
  options: any;
  changed: string;
  format: string;
  related: any;
  accept: string;
  parameters: any;
  disabled: boolean;
  minlength: any;
  maxlength: any;
  placeholder: any;
  allowShare: number;
  allowStatistic: number;
  code: any;
  codeOnDb: any;
  componentUI: any;
  dataType: any;
  id: string;
  name: string;
  nameEn: any;
  objClassCode: string;
  required: number;
  seqNum: number;
  apiURL: string;

  constructor(options: {
    value?: T,
    key?: string,
    label?: string,
    isValidate?: boolean,
    order?: number,
    controlType?: string,
    format?: string,
    options?: any,
    related?: any,
    accept?: any;
    parameters?: any;
    disabled?: boolean;
    minlength?: any;
    maxlength?: any;
    placeholder?: any;
    allowShare?: number;
    allowStatistic?: number;
    code?: any;
    codeOnDb?: any;
    componentUI?: any;
    dataType?: any;
    id?: string;
    name?: string;
    nameEn?: any;
    objClassCode?: string;
    required?: number;
    seqNum?: number;
    apiURL?: string;

  } = {}) {
    this.value = options.value;
    this.key = options.key || '';
    this.label = options.label || '';
    this.isValidate = !!options.isValidate;
    this.order = options.order === undefined ? 1 : options.order;
    this.controlType = options.controlType || '';
    this.format = options.format || 'DD/MM/YYYY';
    this.options = options.options || [];
    this.related = options.related || [];
    this.accept = options.accept;
    this.componentUI = options.componentUI;
    this.parameters = options.parameters;
    this.disabled = options.disabled;
    this.minlength = options.minlength;
    this.maxlength = options.maxlength;
    this.placeholder = options.placeholder;
    this.allowShare = options.allowShare;
    this.allowStatistic = options.allowShare;
    this.code = options.code;
    this.codeOnDb = options.codeOnDb;
    this.componentUI = options.componentUI;
    this.dataType = options.dataType;
    this.id = options.id;
    this.name = options.name;
    this.nameEn = options.nameEn;
    this.objClassCode = options.objClassCode;
    this.required = options.required;
    this.seqNum = options.seqNum;
    this.apiURL = options.apiURL;
  }
}


export class ControlDescriptor {
  type: string;
  isValidate: boolean;
  display: string;
  title: string;
  value: any;
  changed: string;
  format: string;
  options: any;
  related: any;
  accept: string;
  order: any;
  parameters: any;
  disabled: boolean;
  minlength: any;
  maxlength: any;
  placeholder: any;
  controlType: string;
  allowShare: number;
  allowStatistic: number;
  code: any;
  codeOnDb: any;
  componentUI: any;
  dataType: any;
  id: string;
  name: string;
  nameEn: any;
  objClassCode: string;
  required: number;
  seqNum: number;
  apiURL: string;
}
