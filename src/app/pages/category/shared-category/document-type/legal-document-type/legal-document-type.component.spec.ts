import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LegalDocumentTypeComponent } from './legal-document-type.component';

describe('LegalDocumentTypeComponent', () => {
  let component: LegalDocumentTypeComponent;
  let fixture: ComponentFixture<LegalDocumentTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LegalDocumentTypeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LegalDocumentTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
