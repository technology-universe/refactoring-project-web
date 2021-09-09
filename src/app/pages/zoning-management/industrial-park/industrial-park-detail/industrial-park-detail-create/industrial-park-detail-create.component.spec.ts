import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialParkDetailCreateComponent } from './industrial-park-detail-create.component';

describe('IndustrialParkDetailCreateComponent', () => {
  let component: IndustrialParkDetailCreateComponent;
  let fixture: ComponentFixture<IndustrialParkDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialParkDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialParkDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
