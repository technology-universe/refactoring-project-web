import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { admstrProced } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'e-form-response',
  templateUrl: './e-form-response.component.html',
  styleUrls: ['./e-form-response.component.scss']
})
export class EFormResponseComponent implements OnInit {
  @Input() 
  get admstrProced():admstrProced {return this._admstrProced}
  set admstrProced(admstrProced: admstrProced){
    this.documentService.getListEform(admstrProced.admstrProcedSectorId,admstrProced.id)
    console.log(admstrProced)
  }
  private _admstrProced :admstrProced = null
  constructor(
    // private layerListService: LayerListService,
    public translate: TranslateService,
    public toast: ToastrService,
    public authService: AuthService,
    private documentService: DocumentService,
    // readonly mapService: MapService,
    // public activatedRoute: ActivatedRoute,
  ) { }

  ngOnInit(): void {

  }

}
