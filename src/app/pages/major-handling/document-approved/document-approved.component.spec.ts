import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentApprovedComponent } from './document-approved.component';

describe('DocumentManagementComponent', () => {
  let component: DocumentApprovedComponent;
  let fixture: ComponentFixture<DocumentApprovedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentApprovedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocumentApprovedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
