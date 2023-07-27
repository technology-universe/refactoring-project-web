import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateLevelCertificationProductModalComponent } from './create-level-certification-product-modal.component';

describe('CreateLevelCertificationProductModalComponent', () => {
  let component: CreateLevelCertificationProductModalComponent;
  let fixture: ComponentFixture<CreateLevelCertificationProductModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateLevelCertificationProductModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateLevelCertificationProductModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
