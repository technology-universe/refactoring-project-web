import { Injectable } from '@angular/core';
import {Location} from '@angular/common'; 
import { ChangeURLModel } from '@shared/models/global.model';


@Injectable({
  providedIn: 'root'
})
export class BasicService {

  constructor( private location: Location ) { }

  replaceUrlParams(currentUrl: string, params: ChangeURLModel[]){
    let newUrl = currentUrl + "?";
    for (let item of params){
      newUrl += item.key + "=" + item.value + "&";
    }
    newUrl = newUrl.replace(/.$/,"");
    
    this.location.replaceState(newUrl);
  }
}
