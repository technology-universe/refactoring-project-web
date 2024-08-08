import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileUploadModalV2Component } from './file-upload-modal-v2.component';

describe('FileUploadModalV2Component', () => {
  let component: FileUploadModalV2Component;
  let fixture: ComponentFixture<FileUploadModalV2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FileUploadModalV2Component ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FileUploadModalV2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
