import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InspectionteamInspectComponent } from './inspectionteam-inspect.component';

describe('InspectionteamInspectComponent', () => {
  let component: InspectionteamInspectComponent;
  let fixture: ComponentFixture<InspectionteamInspectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InspectionteamInspectComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InspectionteamInspectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
