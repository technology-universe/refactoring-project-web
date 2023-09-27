import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileUploadFullModalComponent } from './file-upload-full-modal.component';

describe('FileUploadFullModalComponent', () => {
  let component: FileUploadFullModalComponent;
  let fixture: ComponentFixture<FileUploadFullModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FileUploadFullModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FileUploadFullModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
