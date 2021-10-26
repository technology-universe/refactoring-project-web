import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsRecordLicenseComponent } from './tabs-record-license.component';

describe('TabsRecordLicenseComponent', () => {
  let component: TabsRecordLicenseComponent;
  let fixture: ComponentFixture<TabsRecordLicenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsRecordLicenseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsRecordLicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
