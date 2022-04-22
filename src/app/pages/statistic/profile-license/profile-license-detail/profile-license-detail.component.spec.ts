import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileLicenseDetailComponent } from './profile-license-detail.component';

describe('ProfileLicenseDetailComponent', () => {
  let component: ProfileLicenseDetailComponent;
  let fixture: ComponentFixture<ProfileLicenseDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProfileLicenseDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileLicenseDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
