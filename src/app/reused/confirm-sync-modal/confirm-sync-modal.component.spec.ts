import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmSyncModalComponent } from './confirm-sync-modal.component';

describe('ConfirmSyncModalComponent', () => {
  let component: ConfirmSyncModalComponent;
  let fixture: ComponentFixture<ConfirmSyncModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmSyncModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmSyncModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
