import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsCountLicenseComponent } from './tabs-count-license.component';

describe('TabsCountLicenseComponent', () => {
  let component: TabsCountLicenseComponent;
  let fixture: ComponentFixture<TabsCountLicenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsCountLicenseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsCountLicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
