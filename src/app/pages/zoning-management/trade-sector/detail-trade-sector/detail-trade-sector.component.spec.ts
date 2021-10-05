import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailTradeSectorComponent } from './detail-trade-sector.component';

describe('DetailTradeSectorComponent', () => {
  let component: DetailTradeSectorComponent;
  let fixture: ComponentFixture<DetailTradeSectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailTradeSectorComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailTradeSectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
