import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainCertificateExampleComponent } from './main-certificate-example.component';

describe('MainCertificateExampleComponent', () => {
  let component: MainCertificateExampleComponent;
  let fixture: ComponentFixture<MainCertificateExampleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MainCertificateExampleComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MainCertificateExampleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
