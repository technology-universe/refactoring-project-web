import {AbstractControl, ValidatorFn, FormGroup} from '@angular/forms';

export class Validator{
  public static TrimValidator: ValidatorFn = (control: AbstractControl) => {
      if (control.value !=null && control.value.startsWith(' ')) {
        return {
          'trimError': { value: 'control has leading whitespace' }
        };
      }
      if (control.value !=null && control.value.endsWith(' ')) {
        return {
          'trimError': { value: 'control has trailing whitespace' }
        };
      }
      return null;
  };

  public static PhoneValidator: ValidatorFn = (control: AbstractControl) => {
      let phone = control.value;
      if (!phone) return null;
      // let pattern = new RegExp(/(\+843|\+847|\+848|\+849|\+841|03|07|08|09|01[2|6|8|9])+([0-9]{8})\b/);
      // let pattern = new RegExp(/^((\+84|0)+([3|5|7|8|9]+))([0-9]{8})$/);
      let pattern = new RegExp(/^((\+84|0)+([0-9]{1}))([0-9]{8})$/);
      let valid =  pattern.test(phone);
      if (!valid) {
        return  {
          'invalidPhone': { value: 'Invalid Phone number' }
        }
      }
      else return null;
  };

  public static HexColorValidator: ValidatorFn = (control: AbstractControl) => {
      let hexCode = control.value;
      if (!hexCode) return null;
      let pattern = new RegExp(/^#([0-9a-f]{6}|[0-9a-f]{3})$/);
      let valid =  pattern.test(hexCode);
      if (!valid) {
        return  {
          'invalidPhone': { value: 'Invalid hex code' }
        }
      }
      else return null;
  };

  public static TextValidator: ValidatorFn = (control: AbstractControl) => {
      
    let text = control.value;
    if (!text) return null;
    const isWhitespace = (control.value || '').trim().length === 0;
    if (isWhitespace) return  {
      'invalidText': { value: 'Invalid text' }
    };
    let pattern = new RegExp(/^[0-9a-zA-Z_ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂẾưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ&\s;,.\/\-–_'\()]+$/);
    let valid =  pattern.test(text);
    if (!valid) {
      return  {
        'invalidText': { value: 'Invalid text' }
      }
    }
    else return null;
  };

  public static EnglishValidator: ValidatorFn = (control: AbstractControl) => {
      
    let text = control.value;
    if (!text) return null;
    const isWhitespace = (control.value || '').trim().length === 0;
    if (isWhitespace) return  {
      'invalidText': { value: 'Invalid text' }
    };
    let pattern = new RegExp(/^[A-Za-z][A-Za-z0-9\s]*$/);
    let valid =  pattern.test(text);
    if (!valid) {
      return  {
        'invalidText': { value: 'Invalid text' }
      }
    }
    else return null;
  };

  public static LowcaseValidator: ValidatorFn = (control: AbstractControl) => {
      let char = control.value;
      let pattern = new RegExp(/^[a-z]+$/);
      let valid =  pattern.test(char);
      if (!valid) {
        return  {
          'invalidLowercase': { value: 'Invalid Lowercase Characters' }
        }
      }
      else return null;
  };

  public static UpcaseValidator: ValidatorFn = (control: AbstractControl) => {
      let char = control.value;
      let pattern = new RegExp(/^[A-Z]+$/);
      let valid =  pattern.test(char);
      if (!valid) {
        return  {
          'invalidUppercase': { value: 'Invalid Uppercase Characters' }
        }
      }
      else return null;
  };

  public static EmailValidator: ValidatorFn = (control: AbstractControl) => {
      
      let email = control.value;
      let pattern = new RegExp(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/);
      let valid =  pattern.test(email);
      if (!valid) {
        return  {
          'invalidMail': { value: 'Invalid Email' }
        }
      }
      else return null;
  };

  public static HostnameValidator: ValidatorFn = (control: AbstractControl) => {
      
    let host = control.value;
    let pattern = new RegExp(/^(([a-zA-Z0-9]|[a-zA-Z0-9][a-zA-Z0-9\-]*[a-zA-Z0-9])\.)*([A-Za-z0-9]|[A-Za-z0-9][A-Za-z0-9\-]*[A-Za-z0-9])$/);
    let valid =  pattern.test(host);
    if (!valid) {
      return  {
        'invalidHostname': { value: 'Invalid Hostname' }
      }
    }
    else return null;
  };

  public static MailPortValidator: ValidatorFn = (control: AbstractControl) => {
      
    let port = control.value;
    if (isNaN(port) || port > 1000) {
      return  {
        'invalidMailPort': { value: 'Invalid Mail Port' }
      }
    } else return null;
  };

  public static Anphanumeric: ValidatorFn = (control: AbstractControl) => {
      let char = control.value;
      let pattern = new RegExp(/^[a-zA-Z0-9]+$/);
      let valid =  pattern.test(char);
      if (!valid) {
        return  {
          'invalidAnphanumeric': { value: 'Invalid Anphanumeric' }
        }
      }
      else return null;
  }

  public static IntegerValidator: ValidatorFn = (control: AbstractControl) => {
      let char = control.value;
      let pattern = new RegExp(/^[0-9]+$/);
      let valid =  pattern.test(char);
      if (!valid) {
        return  {
          'invalidInteger': { value: 'Not an integer' }
        }
      }
      else return null;
  }

  public static NumberValidator: ValidatorFn = (control: AbstractControl) => {
    let char = control.value;
    if (!control.value) return null; 
    else {
      let pattern = new RegExp(/^[0-9]+$/);
      let valid =  pattern.test(char);
      if (!valid) {
        return  {
          'invalidInteger': { value: 'Not an integer' }
        }
      }
      else return null;
    }
}

  public static NameLowercase: ValidatorFn = (control: AbstractControl) => {
      let char = control.value;
      if (char.length > 50) {
        return  {
          'invalidMaxLength': { value: 'MaxLenght is 50' }
        }
      }

      if (char.endsWith('-')) {
        return  {
          'invalidEndsWith': { value: 'Name cannot ends with "-"' }
        }
      }

      let pattern = new RegExp(/^[a-z][a-z0-9\-]*$/);
      let valid =  pattern.test(char);
      if (!valid) {
        return  {
          'invalidNameLowercase': { value: 'Invalid Name Lowercase' }
        }
      }
      else return null;
  }

  public static Username: ValidatorFn = (control: AbstractControl) => {
    let char = control.value;
    if (char.length > 30) {
      return  {
        'invalidMaxLength': { value: 'MaxLength is 30' }
      }
    }

    if (char.length < 3) {
      return  {
        'invalidMinLength': { value: 'MinLength is 3' }
      }
    }

    if (char.endsWith('-') || char.endsWith('_') || char.endsWith('.')) {
      return  {
        'invalidEndsWith': { value: 'Username cannot ends with "-" or "_" or "."' }
      }
    }

    let pattern = new RegExp(/^[a-zA-Z][a-zA-Z0-9-_.]*$/);
    let valid =  pattern.test(char);
    if (!valid) {
      return  {
        'invalidUsername': { value: 'Invalid Username' }
      }
    }
    else return null;
  }

  public static Password: ValidatorFn = (control: AbstractControl) => {
    let char = control.value;
    let pattern = new RegExp(/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[$@$!%*?&]).{8,}/);
    let valid =  pattern.test(char);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid Password' }
      }
    }
    else return null;
  }

  public static CodeValidator: ValidatorFn = (control: AbstractControl) => {
    let code = control.value;
    let pattern = new RegExp(/^[A-Z0-9_]*$/);
    let valid =  pattern.test(code);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid Code' }
      }
    }
    else return null;
  }

  public static CodePlusValidator: ValidatorFn = (control: AbstractControl) => {
    let code = control.value;
    let pattern = new RegExp(/^[a-zA-Z0-9_]+$/);
    let valid =  pattern.test(code);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid CodePlus' }
      }
    }
    else return null;
  }
  
  public static InsensitiveCodeValidator: ValidatorFn = (control: AbstractControl) => {
    let code = control.value;
    let pattern = new RegExp(/^[a-zA-Z0-9_-]+$/);
    let valid =  pattern.test(code);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid Insensitive Code' }
      }
    }
    else return null;
  }

  public static TypeValidator: ValidatorFn = (control: AbstractControl) => {
    let type = control.value;
    let pattern = new RegExp(/^[0-9a-zA-Z_\s;.\/\-'\()]+$/);
    let valid =  pattern.test(type);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid Type' }
      }
    }
    else return null;
  }

  public static UrlValidator: ValidatorFn = (control: AbstractControl) => {
    let type = control.value;
    if (!type) return null
    let pattern = new RegExp(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g);
    let valid =  pattern.test(type);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid URL' }
      }
    }
    else return null;
  }

  public static AvatarUrlValidator: ValidatorFn = (control: AbstractControl) => {
    let type = control.value as string;
    if (!type) return null;
    type = type.toLowerCase();
    let pattern = new RegExp(/^https?:\/\/.[^\s]+\.(?:png|jpe?g|gif)$/);
    let valid =  pattern.test(type);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid Avatar URL' }
      }
    }
    else return null;
  }

  public static CoordinateValidator: ValidatorFn = (control: AbstractControl) => {
    let type = control.value;
    let valid = !isNaN(Number(type));
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid Coordinates' }
      }
    }
    else return null;
  }

  public static ObjClassCodeValidator: ValidatorFn = (control: AbstractControl) => {
    let type = control.value;
    if (!type) return null
    let pattern = new RegExp(/^[0-9a-zA-Z_\s;.\/\-'\()]+$/);
    let valid =  pattern.test(type);
    if (!valid) {
      return  {
        'invalid': { value: 'Invalid ObjClass Code' }
      }
    }
    else return null;
  }

  public static FloatValidator: ValidatorFn = (control: AbstractControl) => {
    let char = control.value;
    let pattern = new RegExp(/^[0-9]*[.]?[0-9]+$/);///^[+-]?\d+(\.\d+)?$/
    let valid =  pattern.test(char);
    if (!valid) {
      return  {
        'invalidFloat': { value: 'Not an float' }
      }
    }
    else return null;
  }
}

export function MustMatch(controlName: string, matchingControlName: string) {
  return (formGroup: FormGroup) => {
      const control = formGroup.controls[controlName];
      const matchingControl = formGroup.controls[matchingControlName];

      if (matchingControl.errors && !matchingControl.errors.mustMatch) {
          // return if another validator has already found an error on the matchingControl
          return;
      }

      // set error on matchingControl if validation fails
      if (control.value !== matchingControl.value) {
          matchingControl.setErrors({ mustMatch: true });
      } else {
          matchingControl.setErrors(null);
      }
  }
}