import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileAppraisalComponent } from './file-appraisal.component';

describe('FileAppraisalComponent', () => {
  let component: FileAppraisalComponent;
  let fixture: ComponentFixture<FileAppraisalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FileAppraisalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FileAppraisalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
