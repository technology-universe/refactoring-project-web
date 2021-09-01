import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialParkComponent } from './industrial-park.component';

describe('IndustrialParkComponent', () => {
  let component: IndustrialParkComponent;
  let fixture: ComponentFixture<IndustrialParkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialParkComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialParkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
