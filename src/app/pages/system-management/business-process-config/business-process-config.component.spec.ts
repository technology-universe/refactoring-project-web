import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessProcessConfigComponent } from './business-process-config.component';

describe('BusinessProcessConfigComponent', () => {
  let component: BusinessProcessConfigComponent;
  let fixture: ComponentFixture<BusinessProcessConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BusinessProcessConfigComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessProcessConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
