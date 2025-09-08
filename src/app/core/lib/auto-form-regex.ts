import { RegexType } from '@shared/enums/auto-form-regex.enum';
import { validate as uuidValidate } from 'uuid';
export class AutoFormRegex {

  public static AutoValidate(type: string, value, maxSize?: number, minSize?: number, maxValue?: string, minValue?: string){
    switch (type) {
      case RegexType.TEXT_EXT:
        return this.TextExtValidate(value, maxSize, minSize);
      case RegexType.TEXT:
        return this.TextValidate(value, maxSize, minSize);
      case RegexType.UUID:
        return this.UuidValidate(value);
      case RegexType.CODE:
        return this.CodeValidate(value, maxSize, minSize);
      case RegexType.MAIL:
        return this.MailValidate(value, maxSize, minSize);
      case RegexType.DATE:
        return this.DateValidate(value);
      case RegexType.PHONE:
        return this.PhoneValidate(value, maxSize, minSize);
      case RegexType.NUM_INT:
        return this.IntegerValidate(value, maxValue, minValue);
      case RegexType.NUM_DEC:
        return this.DecimalValidate(value, maxValue, minValue);
      case RegexType.URL:
        return this.URLValidate(value);
      case RegexType.HEX_COLOR:
        return this.HexColorValidate(value);
      default:
        return null;
    }
  }

  public static TextExtValidate(value, maxSize?: number, minSize?: number) {
    if (!value) return null;
    else {
      //check max-min size
      if (typeof minSize === "number" && value.length < minSize) {
        return ' phải chứa tối thiểu ' + minSize + ' ký tự.';
      }
      if (typeof maxSize === "number" && value.length > maxSize) {
        return ' chỉ chứa tối đa ' + maxSize + ' ký tự.';
      }
      //validate regex
      let pattern = new RegExp(/^[0-9a-zA-Z_ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ&\s;:,.\/\-–_'\()\+]+$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return " không hợp lệ. (Gợi ý: chỉ chứa ký tự thường, ký tự in hoa có dấu, số, dấu chấm, dấu phẩy, gạch dưới _, gạch ngang -, dấu &, dấu ngoặc (), dấu cộng, dấu hai chấm, dấu chấm phẩy!";
      }
      return null;
    }
  }

  public static TextValidate(value, maxSize?: number, minSize?: number){
    if (!value) return null;
    else {
      //check max-min size
      if (typeof minSize === "number" && value.length < minSize) {
        return ' phải chứa tối thiểu ' + minSize + ' ký tự.';
      }
      if (typeof maxSize === "number" && value.length > maxSize) {
        return ' chỉ chứa tối đa ' + maxSize + ' ký tự.';
      }
      //validate regex
      let pattern = new RegExp(/^[0-9a-zA-Z_ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ&\s;,.\/\-–_'\()]+$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return " không hợp lệ. (Gợi ý: Chỉ chứa chữ (bao gồm in hoa và thường), số và các ký tự '_', '-', '(', ')', '.', ',', ';', '/', ''')";
      }
      return null;
    }
  }

  public static URLValidate(value){
    if (!value) return;

    const errorMessage = ' phải là chuỗi kiểu đường dẫn URL!';
    try {
      const url = new URL(value);
      return !url ? errorMessage : null;
    } catch (error) {
      return errorMessage;
    }
  }

  public static UuidValidate(value){
    if (!value) return null;
    else {
      const isValid = uuidValidate(value);
      if (!isValid) return " không hợp lệ. (Gợi ý: Phải có đúng 32 ký tự gồm chữ, số)";
      return null;
    }
  }

  public static CodeValidate(value, maxSize?: number, minSize?: number){
    if (!value) return null;
    else {
      //check max-min size
      if (typeof minSize === "number" && value.length < minSize) {
        return ' phải chứa tối thiểu ' + minSize + ' ký tự.';
      }
      if (typeof maxSize === "number" && value.length > maxSize) {
        return ' chỉ chứa tối đa ' + maxSize + ' ký tự.';
      }
      //validate regex
      let pattern = new RegExp(/^[A-Z0-9_\-\/]*$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return " không hợp lệ. (Gợi ý: Chỉ chứa chữ in hoa, số và dấu '_', '-')";
      }
      return null;
    }
  }

  public static MailValidate(value, maxSize?: number, minSize?: number){
    if (!value) return null;
    else {
      //check max-min size
      if (typeof minSize === "number" && value.length < minSize) {
        return ' phải chứa tối thiểu ' + minSize + ' ký tự.';
      }
      if (typeof maxSize === "number" && value.length > maxSize) {
        return ' chỉ chứa tối đa ' + maxSize + ' ký tự.';
      }
      //validate regex
      let pattern = new RegExp(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return " không hợp lệ.";
      }
      return null;
    }
  }

  public static PhoneValidate(value, maxSize?: number, minSize?: number){
    if (!value) return null;
    else {
      // //check max-min size
      // if (typeof minSize === "number" && value.length < minSize) {
      //   return  ' phải chứa tối thiểu ' + minSize + ' số.';
      // }
      // if (typeof maxSize === "number" && value.length > maxSize) {
      //   return  ' chỉ chứa tối đa ' + maxSize + ' số.';
      // }
      //validate regex
      // let pattern = new RegExp(/^((\+84|0){1}([3|5|7|8|9]+))([0-9]{8})$/);
      let pattern = new RegExp(/^((\+84|0)+([235789]{1}))([0-9]{8,9})$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return  " không hợp lệ. (Gợi ý: Số điện thoại phải bắt đầu bằng đầu số 0 hoặc +84 và có độ dài 10-14 ký tự)";
      }
      return null;
    }
  }

  public static HexColorValidate(value, maxSize?: number, minSize?: number){
    if (!value) return null;
    else {
      let pattern = new RegExp(/^#([0-9a-f]{6}|[0-9a-f]{3})$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return  " không hợp lệ.";
      }
      return null;
    }
  }

  public static DateValidate(value: string) {
    const dateString = value?.substring(0, 10);
    if (!dateString) return null;

    let pattern = new RegExp(/^(?!0)\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
    if (!pattern.test(dateString)) {
        return " không hợp lệ (Năm gồm 4 chữ số từ 1 đến 9).";
    }

    let [year, month, day] = dateString.split("-").map(Number);
    let date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
        return " không hợp lệ (Năm gồm 4 chữ số từ 1 đến 9).";
    }

    return null;
  }

  public static IntegerValidate(value, maxValue?: string, minValue?: string){
    if (!value) return null;
    else {
      //check max-min size
      if (minValue && parseInt(value) < parseInt(minValue)) {
        return  ' phải có giá trị tối thiểu ' + minValue + '.';
      }
      if (maxValue && parseInt(value) > parseInt(maxValue)) {
        return  ' chỉ có giá trị tối đa ' + maxValue + '.';
      }
      //validate regex
      let pattern = new RegExp(/^\-?[0-9]+$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return  " không hợp lệ. (Gợi ý: Phải là dạng số nguyên)";
      }
      return null;
    }
  }

  public static DecimalValidate(value, maxValue?: string, minValue?: string){
    if (!value) return null;
    else {
      //check max-min size
      if (minValue && parseFloat(value) < parseFloat(minValue)) {
        return  ' phải có giá trị tối thiểu ' + minValue + '.';
      }
      if (maxValue && parseFloat(value) > parseFloat(maxValue)) {
        return  ' chỉ có giá trị tối đa ' + maxValue + '.';
      }
      //validate regex
      let pattern = new RegExp(/^\-?[0-9]*\.?[0-9]+$/);
      let valid =  pattern.test(value);
      if (!valid) {
        return  " không hợp lệ. (Gợi ý: Phải là dạng số thực)";
      }
      return null;
    }
  }
}

