import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupportedDomesticComponent } from './supported-domestic.component';

describe('SupportedDomesticComponent', () => {
  let component: SupportedDomesticComponent;
  let fixture: ComponentFixture<SupportedDomesticComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupportedDomesticComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupportedDomesticComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
