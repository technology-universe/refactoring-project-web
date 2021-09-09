import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialParkDetailComponent } from './industrial-park-detail.component';

describe('IndustrialParkDetailComponent', () => {
  let component: IndustrialParkDetailComponent;
  let fixture: ComponentFixture<IndustrialParkDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialParkDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialParkDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
