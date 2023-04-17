import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmationDetailComponent } from './confirmation-detail.component';

describe('ConfirmationDetailComponent', () => {
  let component: ConfirmationDetailComponent;
  let fixture: ComponentFixture<ConfirmationDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmationDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
