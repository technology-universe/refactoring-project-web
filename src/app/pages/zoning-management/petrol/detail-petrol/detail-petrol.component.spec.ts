import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailPetrolComponent } from './detail-petrol.component';

describe('DetailPetrolComponent', () => {
  let component: DetailPetrolComponent;
  let fixture: ComponentFixture<DetailPetrolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailPetrolComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailPetrolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
