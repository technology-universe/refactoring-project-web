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
