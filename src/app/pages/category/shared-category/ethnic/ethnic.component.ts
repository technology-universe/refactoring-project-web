import { Component, OnInit, ViewChild,  } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'

@Component({
  selector: 'app-ethnic',
  templateUrl: './ethnic.component.html',
  styleUrls: ['./ethnic.component.scss']
})
export class EthnicComponent implements OnInit {

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  constructor(private router: Router) { }

  ngOnInit(): void {
    
  }
  
  submit(event) {
    console.log(event)
  }

}
