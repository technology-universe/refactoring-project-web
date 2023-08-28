import {
  NgbDateParserFormatter,
  NgbDateStruct,
} from '@ng-bootstrap/ng-bootstrap';
import { Injectable } from '@angular/core';

@Injectable()
export class NgbDateCustomParserFormatter extends NgbDateParserFormatter {
  parse(value: string): NgbDateStruct {
    if (value) {
      const dateParts = value.trim().split('-');
      if (dateParts.length === 1 && !isNaN(Number(dateParts[0]))) {
        return { day: parseInt(dateParts[0]), month: null, year: null };
      } else if (
        dateParts.length === 2 &&
        !isNaN(Number(dateParts[0])) &&
        !isNaN(Number(dateParts[1]))
      ) {
        return {
          day: parseInt(dateParts[0]),
          month: parseInt(dateParts[1]),
          year: null,
        };
      } else if (
        dateParts.length === 3 &&
        !isNaN(Number(dateParts[0])) &&
        !isNaN(Number(dateParts[1])) &&
        !isNaN(Number(dateParts[2]))
      ) {
        return {
          day: parseInt(dateParts[0]),
          month: parseInt(dateParts[1]),
          year: parseInt(dateParts[2]),
        };
      }
    }
    return null;
  }

  format(date: NgbDateStruct): string {
    return date
      ? `${!isNaN(Number(date.day)) ? String(date.day).padStart(2, '0') : ''}/${
          !isNaN(Number(date.month)) ? String(date.month).padStart(2, '0') : ''
        }/${date.year}`
      : '';
  }
}
