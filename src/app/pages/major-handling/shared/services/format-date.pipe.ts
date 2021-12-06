import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatDate'
})
export class FormatDatePipe implements PipeTransform {

  transform(date: string): string {
    if (date != null) {
      let newDate = "";
      let spliTime = date.split(" ");
      let arr = spliTime[0].split("-");
      if (spliTime[1]) {
        newDate = `${arr[2]}-${arr[1]}-${arr[0]} ${spliTime[1]}`;
      }
      else newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;

      return newDate
    }

  }
}

@Pipe({ name: 'limit40' })
export class LimitText40 implements PipeTransform {
  transform(text: string, limit: number = 40) {
    if (text != null) {
      if (text.length <= limit)
        return text;
      return text.substring(0, limit) + '...';
    }

  }
}
@Pipe({ name: 'limit35' })
export class LimitText35 implements PipeTransform {
  transform(text: string, limit: number = 35) {
    if (text != null) {
      if (text.length <= limit)
        return text;
      return text.substring(0, limit) + '...';
    }

  }
}