import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdministrativeDocumentTypeComponent } from './administrative-document-type.component';

describe('AdministrativeDocumentTypeComponent', () => {
  let component: AdministrativeDocumentTypeComponent;
  let fixture: ComponentFixture<AdministrativeDocumentTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdministrativeDocumentTypeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdministrativeDocumentTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
