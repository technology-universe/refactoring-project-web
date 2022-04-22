import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapModalForDocComponent } from './map-modal.component';

describe('MapModalComponent', () => {
  let component: MapModalForDocComponent;
  let fixture: ComponentFixture<MapModalForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MapModalForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MapModalForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
