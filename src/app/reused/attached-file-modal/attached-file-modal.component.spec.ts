import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttachedFileModalComponent } from './attached-file-modal.component';

describe('AttachedFileModalComponent', () => {
  let component: AttachedFileModalComponent;
  let fixture: ComponentFixture<AttachedFileModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AttachedFileModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AttachedFileModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
