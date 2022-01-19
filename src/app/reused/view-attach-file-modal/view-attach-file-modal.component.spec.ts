import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewAttachFileModalComponent } from './view-attach-file-modal.component';

describe('ViewAttachFileModalComponent', () => {
  let component: ViewAttachFileModalComponent;
  let fixture: ComponentFixture<ViewAttachFileModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewAttachFileModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewAttachFileModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
