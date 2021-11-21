import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AdmstrProcedModel, AdmstrProcedSectorModel } from '@app/pages/major-handling/shared/models/bp.model';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AdmstrProcedSelectionModalComponent } from '../../admstr-proced-selection-modal/admstr-proced-selection-modal.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @Input() data: any;
  @ViewChild(AdmstrProcedSelectionModalComponent) _selectionModal

  constructor(public authService: AuthService, private bpService: BPService, public toast: ToastrService, public translate: TranslateService) { 
  }

  ngOnInit(): void {
    
  }
  
  openSelectionModal() {
    let value = {
      id: this.data.admstrProcedSectorId,
      name: this.data.admstrProcedSectorName
    }
    this._selectionModal.open({
      admstrProcedSector: value
    })
  }
}
