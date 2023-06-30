import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LevelCertificationProductModalComponent } from './level-certification-product-modal.component';

describe('LevelCertificationProductModalComponent', () => {
  let component: LevelCertificationProductModalComponent;
  let fixture: ComponentFixture<LevelCertificationProductModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LevelCertificationProductModalComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LevelCertificationProductModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
