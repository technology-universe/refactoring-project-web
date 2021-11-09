import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CapacityMngDomesticComponent } from './capacity-mng-domestic.component';

describe('CapacityMngDomesticComponent', () => {
  let component: CapacityMngDomesticComponent;
  let fixture: ComponentFixture<CapacityMngDomesticComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CapacityMngDomesticComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CapacityMngDomesticComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
