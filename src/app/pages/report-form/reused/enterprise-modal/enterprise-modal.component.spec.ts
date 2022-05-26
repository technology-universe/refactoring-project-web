import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnterpriseModalComponent } from './enterprise-modal.component';

describe('EnterpriseModalComponent', () => {
  let component: EnterpriseModalComponent;
  let fixture: ComponentFixture<EnterpriseModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EnterpriseModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EnterpriseModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
