import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailLogisticsServiceComponent } from './detail-logistics-service.component';

describe('DetailLogisticsServiceComponent', () => {
  let component: DetailLogisticsServiceComponent;
  let fixture: ComponentFixture<DetailLogisticsServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailLogisticsServiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailLogisticsServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
