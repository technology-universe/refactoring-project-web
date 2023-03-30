import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerStatusComponent } from './layer-status.component';

describe('LayerStatusComponent', () => {
  let component: LayerStatusComponent;
  let fixture: ComponentFixture<LayerStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerStatusComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
