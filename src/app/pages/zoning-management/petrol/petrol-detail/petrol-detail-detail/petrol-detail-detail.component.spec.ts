import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PetrolDetailDetailComponent } from './petrol-detail-detail.component';

describe('PetrolDetailDetailComponent', () => {
  let component: PetrolDetailDetailComponent;
  let fixture: ComponentFixture<PetrolDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PetrolDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PetrolDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
