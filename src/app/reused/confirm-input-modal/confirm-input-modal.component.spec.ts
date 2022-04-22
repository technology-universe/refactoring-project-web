import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmInputModalComponent } from './confirm-input-modal.component';

describe('ConfirmInputModalComponent', () => {
  let component: ConfirmInputModalComponent;
  let fixture: ComponentFixture<ConfirmInputModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmInputModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmInputModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
