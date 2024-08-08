import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifyDenounceContentComponent } from './verify-denounce-content.component';

describe('VerifyDenounceContentComponent', () => {
  let component: VerifyDenounceContentComponent;
  let fixture: ComponentFixture<VerifyDenounceContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VerifyDenounceContentComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VerifyDenounceContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
