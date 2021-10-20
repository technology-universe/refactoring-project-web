import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticsServiceDetailComponent } from './logistics-service-detail.component';

describe('LogisticsServiceDetailComponent', () => {
  let component: LogisticsServiceDetailComponent;
  let fixture: ComponentFixture<LogisticsServiceDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogisticsServiceDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LogisticsServiceDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
