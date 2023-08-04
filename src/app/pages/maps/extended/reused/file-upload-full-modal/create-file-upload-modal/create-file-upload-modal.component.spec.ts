import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateFileUploadModalComponent } from './create-file-upload-modal.component';

describe('CreateFileUploadModalComponent', () => {
  let component: CreateFileUploadModalComponent;
  let fixture: ComponentFixture<CreateFileUploadModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateFileUploadModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateFileUploadModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
