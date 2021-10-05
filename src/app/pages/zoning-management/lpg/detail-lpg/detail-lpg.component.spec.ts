import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailLpgComponent } from './detail-lpg.component';

describe('DetailLpgComponent', () => {
  let component: DetailLpgComponent;
  let fixture: ComponentFixture<DetailLpgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailLpgComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailLpgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
