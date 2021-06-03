import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttachedFileTypeComponent } from './attached-file-type.component';

describe('AttachedFileTypeComponent', () => {
  let component: AttachedFileTypeComponent;
  let fixture: ComponentFixture<AttachedFileTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AttachedFileTypeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AttachedFileTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
