import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialParkCreateComponent } from './industrial-park-create.component';

describe('IndustrialParkCreateComponent', () => {
  let component: IndustrialParkCreateComponent;
  let fixture: ComponentFixture<IndustrialParkCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialParkCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialParkCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
