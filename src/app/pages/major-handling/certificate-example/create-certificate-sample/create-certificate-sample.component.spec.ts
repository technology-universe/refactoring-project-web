import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCertificateSampleComponent } from './create-certificate-sample.component';

describe('CreateCertificateSampleComponent', () => {
  let component: CreateCertificateSampleComponent;
  let fixture: ComponentFixture<CreateCertificateSampleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateCertificateSampleComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCertificateSampleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
