import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkingDocumentManagementComponent } from './working-document-management.component';

describe('WorkingDocumentManagementComponent', () => {
  let component: WorkingDocumentManagementComponent;
  let fixture: ComponentFixture<WorkingDocumentManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WorkingDocumentManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkingDocumentManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
